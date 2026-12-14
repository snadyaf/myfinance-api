const {sequelize,Invoices,CreditCards,Accounts,FinancialMovements,Installments}=require('../models');

async function get(request,response){const x=await Invoices.findOne({where:{id:request.params.id,user_id:request.user.id}});
if(!x)return response.status(404).json({mensagem:'Fatura não encontrada.'});
response.json(x)}
async function pay(request,response){const t=await sequelize.transaction();
try{const invoice=await Invoices.findOne({where:{id:request.params.id,user_id:request.user.id},transaction:t,lock:t.LOCK.UPDATE});
if(!invoice){await t.rollback();
return response.status(404).json({mensagem:'Fatura não encontrada.'})}if(invoice.status==='paid'){await t.rollback();
return response.status(409).json({mensagem:'Fatura já paga.'})}
const card=await CreditCards.findOne({where:{id:invoice.credit_card_id,user_id:request.user.id},transaction:t});
const account=await Accounts.findOne({where:{id:request.body.account_id||card.account_id,user_id:request.user.id,status:'active'},transaction:t});
if(!account){await t.rollback();
return response.status(400).json({mensagem:'Conta para pagamento inválida.'})}
const paidAt=request.body.paid_at||new Date().toISOString();
await invoice.update({status:'paid',paid_at:paidAt},{transaction:t});
await Installments.update({status:'paid'},{where:{invoice_id:invoice.id},transaction:t});
await FinancialMovements.create({user_id:request.user.id,account_id:account.id,type:'expense',amount:invoice.total_amount,movement_date:paidAt.slice(0,10),description:`Pagamento da fatura ${invoice.reference_month}/${invoice.reference_year}`},{transaction:t});
await t.commit();
response.json(invoice)}catch(e){await t.rollback();
response.status(500).json({mensagem:'Erro ao pagar fatura.'})}}
module.exports={get,pay};

