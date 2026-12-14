const {CreditCards,Accounts,Invoices}=require('../models');

async function list(request,response){const rows=await CreditCards.findAll({where:{user_id:request.user.id},include:[{model:Accounts,as:'account',attributes:['id','name']}],order:[['created_at','DESC']]});
const out=[];
for(const c of rows){const inv=await Invoices.findAll({where:{credit_card_id:c.id,user_id:request.user.id,status:{[require('sequelize').Op.notIn]:['paid','canceled']}}});
const used=inv.reduce((s,i)=>s+Number(i.total_amount),0);
out.push({...c.toJSON(),committed_amount:used,available_limit:Math.max(0,Number(c.credit_limit)-used)})}response.json(out)}
async function create(request,response){const {name,credit_limit,closing_day,due_day,account_id}=request.body;
if(!name||!(Number(credit_limit)>0)||!Number.isInteger(Number(closing_day))||!Number.isInteger(Number(due_day))||closing_day<1||closing_day>31||due_day<1||due_day>31||!account_id)return response.status(400).json({mensagem:'Dados do cartão inválidos.'});
const a=await Accounts.findOne({where:{id:account_id,user_id:request.user.id}});
if(!a)return response.status(400).json({mensagem:'Conta de pagamento inválida.'});
const x=await CreditCards.create({...request.body,user_id:request.user.id,status:'active'});
response.status(201).json(x)}
async function update(request,response){const x=await CreditCards.findOne({where:{id:request.params.id,user_id:request.user.id}});
if(!x)return response.status(404).json({mensagem:'Cartão não encontrado.'});
await x.update({account_id:request.body.account_id??x.account_id,name:request.body.name??x.name,institution:request.body.institution??x.institution,credit_limit:request.body.credit_limit??x.credit_limit,closing_day:request.body.closing_day??x.closing_day,due_day:request.body.due_day??x.due_day});
response.json(x)}
async function remove(request,response){const x=await CreditCards.findOne({where:{id:request.params.id,user_id:request.user.id}});
if(!x)return response.status(404).json({mensagem:'Cartão não encontrado.'});
await x.update({status:'inactive'});
response.json({mensagem:'Cartão desativado.'})}
async function invoices(request,response){const x=await CreditCards.findOne({where:{id:request.params.id,user_id:request.user.id}});
if(!x)return response.status(404).json({mensagem:'Cartão não encontrado.'});
response.json(await Invoices.findAll({where:{credit_card_id:x.id,user_id:request.user.id},order:[['reference_year','DESC'],['reference_month','DESC']]}))}
module.exports={list,create,update,remove,invoices};

