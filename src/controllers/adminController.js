const {Users,Accounts,Transactions}=require('../models');

async function users(request,response){const rows=await Users.findAll({attributes:['id','name','email','phone','birth_date','role','status','created_at'],order:[['created_at','DESC']]});
response.json(rows)}
async function updateUserStatus(request,response){const user=await Users.findByPk(request.params.id);
if(!user)return response.status(404).json({mensagem:'Usuário não encontrado.'});
if(user.id===request.user.id)return response.status(400).json({mensagem:'Não é possível desativar a própria conta por esta rota.'});
const {status}=request.body;
if(!['active','inactive'].includes(status))return response.status(400).json({mensagem:'Status inválido.'});
await user.update({status});
response.json({id:user.id,status:user.status})}
async function indicators(request,response){const [users,active,accounts,transactions]=await Promise.all([Users.count(),Users.count({where:{status:'active'}}),Accounts.count(),Transactions.count()]);
response.json({users,active_users:active,accounts,transactions})}
module.exports={users,updateUserStatus,indicators};

