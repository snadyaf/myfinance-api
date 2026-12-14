const { Op } = require('sequelize');

const { sequelize, Transactions, Accounts, Categories, FinancialMovements } = require('../models');

const today=()=>new Date().toISOString().slice(0,10);

async function list(request,response){const where={user_id:request.user.id};
if(request.query.type)where.type=request.query.type;
if(request.query.status==='overdue'){where.status='pending';
where.due_date={[Op.lt]:today()};
}else if(request.query.status)where.status=request.query.status;
if(request.query.category_id)where.category_id=request.query.category_id;
if(request.query.account_id)where.account_id=request.query.account_id;
if(request.query.from||request.query.to){where.competence_date={};
if(request.query.from)where.competence_date[Op.gte]=request.query.from;
if(request.query.to)where.competence_date[Op.lte]=request.query.to;
}
const rows=await Transactions.findAll({where,include:[{model:Accounts,as:'account',attributes:['id','name']},{model:Categories,as:'category',attributes:['id','name','color']}],order:[['competence_date','DESC'],['id','DESC']]});
for(const t of rows)if(t.type==='expense'&&t.status==='pending'&&t.due_date&&t.due_date<today())t.status='overdue';
response.json(rows)}
async function get(request,response){const row=await Transactions.findOne({where:{id:request.params.id,user_id:request.user.id},include:[{model:Accounts,as:'account'},{model:Categories,as:'category'}]});
if(!row)return response.status(404).json({mensagem:'Lançamento não encontrado.'});
response.json(row)}
async function validate(request){const {type,description,amount,category_id,account_id,competence_date}=request.body;
if(!['income','expense'].includes(type)||!description||!(Number(amount)>0)||!category_id||!account_id||!competence_date)throw new Error('Informe tipo, descrição, valor maior que zero, categoria, conta e data de competência.');
const [a,c]=await Promise.all([Accounts.findOne({where:{id:account_id,user_id:request.user.id,status:'active'}}),Categories.findOne({where:{id:category_id,status:'active',[Op.or]:[{user_id:request.user.id},{user_id:null}]}})]);
if(!a)throw new Error('Conta inválida ou inativa.');
if(!c||c.type!==type)throw new Error('Categoria inválida para o tipo de lançamento.');
}
async function create(request,response){try{await validate(request);
const row=await Transactions.create({...request.body,user_id:request.user.id,amount:Number(request.body.amount),status:'pending'});
response.status(201).json(row)}catch(e){response.status(400).json({mensagem:e.message})}}
async function update(request,response){const row=await Transactions.findOne({where:{id:request.params.id,user_id:request.user.id}});
if(!row)return response.status(404).json({mensagem:'Lançamento não encontrado.'});
if(['paid','received','canceled'].includes(row.status))return response.status(409).json({mensagem:'Não é possível editar lançamento baixado ou cancelado.'});
try{await validate({...request,user:{id:request.user.id}});
await row.update({type:request.body.type,description:request.body.description,amount:Number(request.body.amount),category_id:request.body.category_id,account_id:request.body.account_id,competence_date:request.body.competence_date,due_date:request.body.due_date??null,notes:request.body.notes??null});
response.json(row)}catch(e){response.status(400).json({mensagem:e.message})}}
async function settle(request,response){const t=await sequelize.transaction();
try{const row=await Transactions.findOne({where:{id:request.params.id,user_id:request.user.id},transaction:t,lock:t.LOCK.UPDATE});
if(!row){await t.rollback();
return response.status(404).json({mensagem:'Lançamento não encontrado.'})}
const wanted=row.type==='income'?'received':'paid';
if(row.status===wanted){await t.rollback();
return response.status(409).json({mensagem:'Lançamento já contabilizado.'})}if(row.status==='canceled'){await t.rollback();
return response.status(409).json({mensagem:'Lançamento cancelado.'})}
const accountId=request.body.account_id||row.account_id;
const account=await Accounts.findOne({where:{id:accountId,user_id:request.user.id,status:'active'},transaction:t});
if(!account){await t.rollback();
return response.status(400).json({mensagem:'Conta inválida.'})}
const paymentDate=request.body.payment_date||today();
await row.update({account_id:accountId,status:wanted,payment_date:paymentDate},{transaction:t});
await FinancialMovements.create({user_id:request.user.id,account_id:accountId,transaction_id:row.id,type:row.type,amount:row.amount,movement_date:paymentDate,description:row.description},{transaction:t});
await t.commit();
response.json(row)}catch(e){await t.rollback();
response.status(500).json({mensagem:'Não foi possível registrar a baixa.',erro:e.message})}}
async function cancel(request,response){const t=await sequelize.transaction();
try{const row=await Transactions.findOne({where:{id:request.params.id,user_id:request.user.id},transaction:t,lock:t.LOCK.UPDATE});
if(!row){await t.rollback();
return response.status(404).json({mensagem:'Lançamento não encontrado.'})}if(row.status==='canceled'){await t.rollback();
return response.status(409).json({mensagem:'Lançamento já cancelado.'})}if(['paid','received'].includes(row.status)){const movements=await FinancialMovements.findAll({where:{transaction_id:row.id,user_id:request.user.id},transaction:t});
for(const m of movements)await FinancialMovements.create({user_id:request.user.id,account_id:m.account_id,transaction_id:row.id,type:m.type==='income'?'expense':'income',amount:m.amount,movement_date:today(),description:`Estorno: ${row.description}`},{transaction:t});
}await row.update({status:'canceled'},{transaction:t});
await t.commit();
response.json({mensagem:'Lançamento cancelado e saldo estornado quando aplicável.'})}catch(e){await t.rollback();
response.status(500).json({mensagem:'Erro ao cancelar lançamento.'})}}
module.exports={list,get,create,update,cancel,pay:(request,response)=>settle(request,response),receive:(request,response)=>settle(request,response)};

