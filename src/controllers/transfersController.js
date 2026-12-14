const {sequelize,Transfers,Accounts,FinancialMovements}=require('../models');

async function list(request,response){response.json(await Transfers.findAll({where:{user_id:request.user.id},order:[['transfer_date','DESC']]}))}
async function get(request,response){const x=await Transfers.findOne({where:{id:request.params.id,user_id:request.user.id}});
if(!x)return response.status(404).json({mensagem:'Transferência não encontrada.'});
response.json(x)}
async function create(request,response){const {source_account_id,destination_account_id,amount,transfer_date,description}=request.body;
if(!source_account_id||!destination_account_id||source_account_id===destination_account_id||!(Number(amount)>0)||!transfer_date)return response.status(400).json({mensagem:'Informe contas diferentes, valor maior que zero e data.'});
const t=await sequelize.transaction();
try{const ids=[source_account_id,destination_account_id];
const acc=await Accounts.findAll({where:{id:ids,user_id:request.user.id,status:'active'},transaction:t,lock:t.LOCK.UPDATE});
if(acc.length!==2)throw new Error('Conta de origem ou destino inválida.');
const tr=await Transfers.create({user_id:request.user.id,source_account_id,destination_account_id,amount,transfer_date,description,status:'completed'},{transaction:t});
await FinancialMovements.create({user_id:request.user.id,account_id:source_account_id,transfer_id:tr.id,type:'expense',amount,movement_date:transfer_date,description:description||'Transferência enviada'},{transaction:t});
await FinancialMovements.create({user_id:request.user.id,account_id:destination_account_id,transfer_id:tr.id,type:'income',amount,movement_date:transfer_date,description:description||'Transferência recebida'},{transaction:t});
await t.commit();
response.status(201).json(tr)}catch(e){await t.rollback();
response.status(400).json({mensagem:e.message})}}
async function cancel(request,response){const t=await sequelize.transaction();
try{const tr=await Transfers.findOne({where:{id:request.params.id,user_id:request.user.id},transaction:t,lock:t.LOCK.UPDATE});
if(!tr){await t.rollback();
return response.status(404).json({mensagem:'Transferência não encontrada.'})}if(tr.status==='canceled'){await t.rollback();
return response.status(409).json({mensagem:'Transferência já cancelada.'})}
const ms=await FinancialMovements.findAll({where:{transfer_id:tr.id,user_id:request.user.id},transaction:t});
for(const m of ms)await FinancialMovements.create({user_id:request.user.id,account_id:m.account_id,transfer_id:tr.id,type:m.type==='income'?'expense':'income',amount:m.amount,movement_date:new Date().toISOString().slice(0,10),description:'Estorno de transferência'},{transaction:t});
await tr.update({status:'canceled'},{transaction:t});
await t.commit();
response.json({mensagem:'Transferência estornada.'})}catch(e){await t.rollback();
response.status(500).json({mensagem:'Erro ao cancelar transferência.'})}}
module.exports={list,get,create,cancel};

