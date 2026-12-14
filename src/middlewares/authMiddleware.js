const jwt=require('jsonwebtoken');
const {Users}=require('../models');

async function authMiddleware(request,response,next){try{const header=request.headers.authorization;
if(!header||!header.startsWith('Bearer '))return response.status(401).json({mensagem:'Token de autenticação não informado.'});
const token=header.slice(7);
const decoded=jwt.verify(token,process.env.JWT_SECRET);
const user=await Users.findByPk(decoded.id,{attributes:['id','role','status']});
if(!user||user.status!=='active')return response.status(401).json({mensagem:'Usuário não encontrado ou inativo.'});
request.user={id:user.id,role:user.role};
return next()}catch(e){return response.status(401).json({mensagem:'Token inválido ou expirado.'})}}
module.exports=authMiddleware;

