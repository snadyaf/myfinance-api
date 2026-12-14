const {Budgets,BudgetCategories,Categories,Transactions}=require('../models');
const {Op}=require('sequelize');

async function list(request,response){const rows=await Budgets.findAll({where:{user_id:request.user.id},include:[{model:BudgetCategories,as:'categories',include:[{model:Categories,as:'category'}]}],order:[['year','DESC'],['month','DESC']]});
response.json(rows)}
async function create(request,response){const {month,year,categories=[]}=request.body;
if(!Number.isInteger(Number(month))||month<1||month>12||!Number.isInteger(Number(year)))return response.status(400).json({mensagem:'Mês e ano inválidos.'});
const exists=await Budgets.findOne({where:{user_id:request.user.id,month,year}});
if(exists)return response.status(409).json({mensagem:'Já existe orçamento para esse mês.'});
const b=await Budgets.create({user_id:request.user.id,month,year,status:'active'});
for(const item of categories){const c=await Categories.findOne({where:{id:item.category_id,type:'expense',status:'active',[Op.or]:[{user_id:request.user.id},{user_id:null}]}});
if(!c)return response.status(400).json({mensagem:'Categoria de despesa inválida.'});
await BudgetCategories.create({budget_id:b.id,category_id:c.id,limit_amount:item.limit_amount})}response.status(201).json(await Budgets.findByPk(b.id,{include:[{model:BudgetCategories,as:'categories'}]}))}
async function get(request,response){const b=await Budgets.findOne({where:{id:request.params.id,user_id:request.user.id},include:[{model:BudgetCategories,as:'categories',include:[{model:Categories,as:'category'}]}]});
if(!b)return response.status(404).json({mensagem:'Orçamento não encontrado.'});
response.json(b)}
async function update(request,response){const b=await Budgets.findOne({where:{id:request.params.id,user_id:request.user.id}});
if(!b)return response.status(404).json({mensagem:'Orçamento não encontrado.'});
if(request.body.status)await b.update({status:request.body.status});
if(Array.isArray(request.body.categories)){for(const item of request.body.categories){const [row]=await BudgetCategories.findOrCreate({where:{budget_id:b.id,category_id:item.category_id},defaults:{budget_id:b.id,category_id:item.category_id,limit_amount:item.limit_amount}});
if(row.limit_amount!==item.limit_amount)await row.update({limit_amount:item.limit_amount})}}response.json(await Budgets.findByPk(b.id,{include:[{model:BudgetCategories,as:'categories'}]}))}
async function progress(request,response){const b=await Budgets.findOne({where:{id:request.params.id,user_id:request.user.id},include:[{model:BudgetCategories,as:'categories',include:[{model:Categories,as:'category'}]}]});
if(!b)return response.status(404).json({mensagem:'Orçamento não encontrado.'});
const from=`${b.year}-${String(b.month).padStart(2,'0')}-01`,to=`${b.year}-${String(b.month).padStart(2,'0')}-${new Date(b.year,b.month,0).getDate()}`;
const result=[];
for(const bc of b.categories){const spent=await Transactions.sum('amount',{where:{user_id:request.user.id,category_id:bc.category_id,type:'expense',status:'paid',payment_date:{[Op.between]:[from,to]}}})||0;
const limit=Number(bc.limit_amount);
result.push({category_id:bc.category_id,name:bc.category?.name,limit_amount:limit,spent,remaining:limit-spent,percentage:limit?spent/limit*100:0,alert:spent>=limit?'exceeded':spent>=limit*.8?'80_percent':'normal'})}response.json({budget_id:b.id,month:b.month,year:b.year,categories:result})}
module.exports={list,create,get,update,progress};

