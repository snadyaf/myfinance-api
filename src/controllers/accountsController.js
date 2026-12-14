const { Accounts, FinancialMovements } = require('../models');
const { Op } = require('sequelize');

async function list(req,res){
 const rows=await Accounts.findAll({where:{user_id:req.user.id},order:[['created_at','DESC']]});
 const ids=rows.map(x=>x.id);
 const movements=ids.length?await FinancialMovements.findAll({where:{user_id:req.user.id,account_id:{[Op.in]:ids}}}):[];
 const result=rows.map(a=>{const balance=movements.filter(m=>m.account_id===a.id).reduce((s,m)=>s+(m.type==='income'?1:-1)*Number(m.amount),Number(a.initial_balance));return {...a.toJSON(),balance:balance.toFixed(2)}});
 res.json(result);
}
async function get(req,res){const row=await Accounts.findOne({where:{id:req.params.id,user_id:req.user.id}});if(!row)return res.status(404).json({mensagem:'Conta não encontrada.'});res.json(row)}
async function create(req,res){const {name,type,institution,initial_balance}=req.body;if(!name||!type||initial_balance===undefined||!Number.isFinite(Number(initial_balance)))return res.status(400).json({mensagem:'Informe nome, tipo e saldo inicial válido.'});const row=await Accounts.create({user_id:req.user.id,name,type,institution,initial_balance});res.status(201).json(row)}
async function update(req,res){const row=await Accounts.findOne({where:{id:req.params.id,user_id:req.user.id}});if(!row)return res.status(404).json({mensagem:'Conta não encontrada.'});await row.update({name:req.body.name??row.name,type:req.body.type??row.type,institution:req.body.institution??row.institution,initial_balance:req.body.initial_balance??row.initial_balance});res.json(row)}
async function remove(req,res){const row=await Accounts.findOne({where:{id:req.params.id,user_id:req.user.id}});if(!row)return res.status(404).json({mensagem:'Conta não encontrada.'});await row.update({status:'inactive'});res.json({mensagem:'Conta desativada.'})}
async function balance(req,res){const row=await Accounts.findOne({where:{id:req.params.id,user_id:req.user.id}});if(!row)return res.status(404).json({mensagem:'Conta não encontrada.'});const ms=await FinancialMovements.findAll({where:{account_id:row.id,user_id:req.user.id}});const value=ms.reduce((s,m)=>s+(m.type==='income'?1:-1)*Number(m.amount),Number(row.initial_balance));res.json({account_id:row.id,balance:value.toFixed(2)})}
module.exports={list,get,create,update,remove,balance};
