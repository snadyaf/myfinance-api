const { Categories } = require('../models');

async function list(request,response){const rows=await Categories.findAll({where:{[require('sequelize').Op.or]:[{user_id:request.user.id},{user_id:null}]},order:[['is_default','DESC'],['name','ASC']]});
response.json(rows)}
async function create(request,response){const {name,type,color,icon}=request.body;
if(!name||!['income','expense'].includes(type))return response.status(400).json({mensagem:'Nome e tipo válido são obrigatórios.'});
const row=await Categories.create({user_id:request.user.id,name,type,color,icon,is_default:false,status:'active'});
response.status(201).json(row)}
async function update(request,response){const row=await Categories.findOne({where:{id:request.params.id,user_id:request.user.id,is_default:false}});
if(!row)return response.status(404).json({mensagem:'Categoria personalizada não encontrada.'});
await row.update({name:request.body.name??row.name,type:request.body.type??row.type,color:request.body.color??row.color,icon:request.body.icon??row.icon});
response.json(row)}
async function remove(request,response){const row=await Categories.findOne({where:{id:request.params.id,user_id:request.user.id,is_default:false}});
if(!row)return response.status(404).json({mensagem:'Categoria personalizada não encontrada.'});
await row.update({status:'inactive'});
response.json({mensagem:'Categoria desativada.'})}
module.exports={list,create,update,remove};

