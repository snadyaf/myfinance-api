const bcrypt=require('bcrypt');
const {Users}=require('../models');

async function profile(request,response){const user=await Users.findByPk(request.user.id,{attributes:{exclude:['password']}});
if(!user)return response.status(404).json({mensagem:'Usuário não encontrado.'});
response.json({user})}
async function updateProfile(request,response){const user=await Users.findByPk(request.user.id);
if(!user)return response.status(404).json({mensagem:'Usuário não encontrado.'});
const {name,email,phone,birth_date}=request.body;
if(email){const normalized=email.trim().toLowerCase();
const exists=await Users.findOne({where:{email:normalized}});
if(exists&&exists.id!==user.id)return response.status(409).json({mensagem:'E-mail já utilizado.'});
user.email=normalized}if(name!==undefined)user.name=name;
if(phone!==undefined)user.phone=phone;
if(birth_date!==undefined)user.birth_date=birth_date;
await user.save();
response.json({user:{id:user.id,name:user.name,email:user.email,phone:user.phone,birth_date:user.birth_date,role:user.role,status:user.status}})}
async function changePassword(request,response){const {current_password,new_password}=request.body;
if(!current_password||!new_password||new_password.length<8)return response.status(400).json({mensagem:'Informe a senha atual e uma nova senha com pelo menos 8 caracteres.'});
const user=await Users.findByPk(request.user.id);
if(!await bcrypt.compare(current_password,user.password))return response.status(400).json({mensagem:'Senha atual incorreta.'});
user.password=await bcrypt.hash(new_password,12);
await user.save();
response.json({mensagem:'Senha alterada com sucesso.'})}
async function deleteAccount(request,response){const user=await Users.findByPk(request.user.id);
if(!user)return response.status(404).json({mensagem:'Usuário não encontrado.'});
await user.update({status:'inactive'});
response.json({mensagem:'Conta desativada. Entre em contato com o suporte para solicitar a exclusão definitiva dos dados.'})}
module.exports={profile,updateProfile,changePassword,deleteAccount};

