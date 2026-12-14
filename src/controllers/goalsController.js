const {FinancialGoals,GoalContributions}=require('../models');

async function list(request,response){const rows=await FinancialGoals.findAll({where:{user_id:request.user.id},include:[{model:GoalContributions,as:'contributions'}],order:[['created_at','DESC']]});
response.json(rows.map(g=>{const total=g.contributions.reduce((s,c)=>s+(c.type==='deposit'?1:-1)*Number(c.amount),0);return {...g.toJSON(),current_amount:total,progress:Math.min(100,total/Number(g.target_amount)*100)}}))}
async function create(request,response){const {name,target_amount}=request.body;
if(!name||!(Number(target_amount)>0))return response.status(400).json({mensagem:'Nome e valor desejado maior que zero são obrigatórios.'});
const x=await FinancialGoals.create({...request.body,user_id:request.user.id,status:'active'});
response.status(201).json(x)}
async function get(request,response){const x=await FinancialGoals.findOne({where:{id:request.params.id,user_id:request.user.id},include:[{model:GoalContributions,as:'contributions'}]});
if(!x)return response.status(404).json({mensagem:'Meta não encontrada.'});
response.json(x)}
async function update(request,response){const x=await FinancialGoals.findOne({where:{id:request.params.id,user_id:request.user.id}});
if(!x)return response.status(404).json({mensagem:'Meta não encontrada.'});
await x.update({name:request.body.name??x.name,description:request.body.description??x.description,target_amount:request.body.target_amount??x.target_amount,deadline:request.body.deadline??x.deadline,status:request.body.status??x.status});
response.json(x)}
async function remove(request,response){const x=await FinancialGoals.findOne({where:{id:request.params.id,user_id:request.user.id}});
if(!x)return response.status(404).json({mensagem:'Meta não encontrada.'});
await x.update({status:'archived'});
response.json({mensagem:'Meta arquivada.'})}
async function contribution(request,response){const goal=await FinancialGoals.findOne({where:{id:request.params.id,user_id:request.user.id}});
if(!goal)return response.status(404).json({mensagem:'Meta não encontrada.'});
const {type,amount,movement_date,description}=request.body;
if(!['deposit','withdrawal'].includes(type)||!(Number(amount)>0)||!movement_date)return response.status(400).json({mensagem:'Tipo, valor maior que zero e data são obrigatórios.'});
const x=await GoalContributions.create({goal_id:goal.id,type,amount,movement_date,description});
const history=await GoalContributions.findAll({where:{goal_id:goal.id}});
const current=history.reduce((sum,item)=>sum+(item.type==='deposit'?1:-1)*Number(item.amount),0);
if(current>=Number(goal.target_amount))await goal.update({status:'completed'});
else if(goal.status==='completed')await goal.update({status:'active'});
response.status(201).json({...x.toJSON(),current_amount:current,progress:Math.min(100,current/Number(goal.target_amount)*100)})}
async function history(request,response){const goal=await FinancialGoals.findOne({where:{id:request.params.id,user_id:request.user.id}});
if(!goal)return response.status(404).json({mensagem:'Meta não encontrada.'});
response.json(await GoalContributions.findAll({where:{goal_id:goal.id},order:[['movement_date','DESC']]}))}
module.exports={list,create,get,update,remove,contribution,history};

