const {sequelize,Purchases,CreditCards,Invoices,Installments}=require('../models');
const {Op}=require('sequelize');

function dueDate(year,month,day){return `${year}-${String(month).padStart(2,'0')}-${String(Math.min(day,new Date(year,month,0).getDate())).padStart(2,'0')}`}
async function list(request,response){response.json(await Purchases.findAll({where:{user_id:request.user.id},include:[{model:Installments,as:'installments'}],order:[['purchase_date','DESC']]}))}
async function get(request,response){const x=await Purchases.findOne({where:{id:request.params.id,user_id:request.user.id},include:[{model:Installments,as:'installments',include:[{model:Invoices,as:'invoice'}]}]});
if(!x)return response.status(404).json({mensagem:'Compra não encontrada.'});
response.json(x)}
async function create(request,response){const {credit_card_id,description,total_amount,purchase_date,installments_count}=request.body;
if(!credit_card_id||!description||!(Number(total_amount)>0)||!purchase_date||!Number.isInteger(Number(installments_count))||installments_count<1)return response.status(400).json({mensagem:'Dados da compra inválidos.'});
const t=await sequelize.transaction();
try{const card=await CreditCards.findOne({where:{id:credit_card_id,user_id:request.user.id,status:'active'},transaction:t});
if(!card)throw new Error('Cartão inválido.');
const openInvoices=await Invoices.findAll({where:{credit_card_id:card.id,user_id:request.user.id,status:{[Op.notIn]:['paid','canceled']}},transaction:t});
const committed=openInvoices.reduce((sum,item)=>sum+Number(item.total_amount),0);
if(committed+Number(total_amount)>Number(card.credit_limit))throw new Error('A compra ultrapassa o limite disponível do cartão.');
const purchase=await Purchases.create({...request.body,user_id:request.user.id,status:'active'},{transaction:t});
const cents=Math.round(Number(total_amount)*100),base=Math.floor(cents/installments_count),remainder=cents-base*installments_count;
const d=new Date(`${purchase_date}T12:00:00`);
if(d.getDate()>Number(card.closing_day))d.setMonth(d.getMonth()+1);
for(let i=0;i<installments_count;i++){const date=new Date(d.getFullYear(),d.getMonth()+i,1);
const month=date.getMonth()+1,year=date.getFullYear();
const nextMonth=new Date(year,month,1);
const dueMonth=nextMonth.getMonth()+1,dueYear=nextMonth.getFullYear();
const invoice=await Invoices.findOrCreate({where:{user_id:request.user.id,credit_card_id,reference_month:month,reference_year:year},defaults:{user_id:request.user.id,credit_card_id,reference_month:month,reference_year:year,closing_date:dueDate(year,month,card.closing_day),due_date:dueDate(dueYear,dueMonth,card.due_day),total_amount:0,status:'open'},transaction:t}).then(x=>x[0]);
const amount=(base+(i<remainder?1:0))/100;
await Installments.create({purchase_id:purchase.id,invoice_id:invoice.id,installment_number:i+1,amount,due_date:invoice.due_date,status:'pending'},{transaction:t});
await invoice.increment('total_amount',{by:amount,transaction:t});
}await t.commit();
response.status(201).json(await getById(purchase.id,request.user.id))}catch(e){await t.rollback();
response.status(400).json({mensagem:e.message})}}
async function getById(id,user_id){return Purchases.findOne({where:{id,user_id},include:[{model:Installments,as:'installments'}]})}
async function installments(request,response){const p=await Purchases.findOne({where:{id:request.params.id,user_id:request.user.id}});
if(!p)return response.status(404).json({mensagem:'Compra não encontrada.'});
response.json(await Installments.findAll({where:{purchase_id:p.id},include:[{model:Invoices,as:'invoice'}],order:[['installment_number','ASC']]}))}
async function remove(request,response){const t=await sequelize.transaction();
try{const p=await Purchases.findOne({where:{id:request.params.id,user_id:request.user.id},transaction:t,lock:t.LOCK.UPDATE});
if(!p){await t.rollback();
return response.status(404).json({mensagem:'Compra não encontrada.'})}
const parts=await Installments.findAll({where:{purchase_id:p.id},transaction:t});
for(const part of parts){const inv=await Invoices.findByPk(part.invoice_id,{transaction:t,lock:t.LOCK.UPDATE});
if(inv&&inv.status!=='paid'){await inv.decrement('total_amount',{by:Number(part.amount),transaction:t});
await part.update({status:'canceled'},{transaction:t})}else if(inv?.status==='paid')throw new Error('Compra possui parcela em fatura paga e não pode ser cancelada integralmente.')}await p.update({status:'canceled'},{transaction:t});
await t.commit();
response.json({mensagem:'Compra cancelada.'})}catch(e){await t.rollback();
response.status(409).json({mensagem:e.message})}}
module.exports={list,get,create,installments,remove};

