const { Accounts, FinancialMovements } = require('../models');

const { Op } = require('sequelize');


async function list(request,response){
 const rows=await Accounts.findAll({where:{user_id:request.user.id},order:[['created_at','DESC']]});

 const ids=rows.map(x=>x.id);

 const movements=ids.length?await FinancialMovements.findAll({where:{user_id:request.user.id,account_id:{[Op.in]:ids}}}):[];

 const result=rows.map(a=>{const balance=movements.filter(m=>m.account_id===a.id).reduce((s,m)=>s+(m.type==='income'?1:-1)*Number(m.amount),Number(a.initial_balance));return {...a.toJSON(),balance:balance.toFixed(2)}});

 response.json(result);

}
async function get(request,response){const row=await Accounts.findOne({where:{id:request.params.id,user_id:request.user.id}});
if(!row)return response.status(404).json({mensagem:'Conta não encontrada.'});
response.json(row)}
async function create(request,response){const {name,type,institution,initial_balance}=request.body;
if(!name||!type||initial_balance===undefined||!Number.isFinite(Number(initial_balance)))return response.status(400).json({mensagem:'Informe nome, tipo e saldo inicial válido.'});
const row=await Accounts.create({user_id:request.user.id,name,type,institution,initial_balance});
response.status(201).json(row)}
async function update(request,response){const row=await Accounts.findOne({where:{id:request.params.id,user_id:request.user.id}});
if(!row)return response.status(404).json({mensagem:'Conta não encontrada.'});
await row.update({name:request.body.name??row.name,type:request.body.type??row.type,institution:request.body.institution??row.institution,initial_balance:request.body.initial_balance??row.initial_balance});
response.json(row)}
async function remove(request,response){const row=await Accounts.findOne({where:{id:request.params.id,user_id:request.user.id}});
if(!row)return response.status(404).json({mensagem:'Conta não encontrada.'});
await row.update({status:'inactive'});
response.json({mensagem:'Conta desativada.'})}
async function balance(request,response){const row=await Accounts.findOne({where:{id:request.params.id,user_id:request.user.id}});
if(!row)return response.status(404).json({mensagem:'Conta não encontrada.'});
const ms=await FinancialMovements.findAll({where:{account_id:row.id,user_id:request.user.id}});
const value=ms.reduce((s,m)=>s+(m.type==='income'?1:-1)*Number(m.amount),Number(row.initial_balance));
response.json({account_id:row.id,balance:value.toFixed(2)})}
module.exports={list,get,create,update,remove,balance};

