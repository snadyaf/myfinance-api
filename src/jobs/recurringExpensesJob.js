const {RecurringExpenses,Transactions}=require('../models');

function addFrequency(date,frequency){const [y,m,day]=date.split('-').map(Number);
if(frequency==='weekly'){const d=new Date(y,m-1,day+7,12);
return d.toISOString().slice(0,10)}
const months={monthly:1,bimonthly:2,quarterly:3,semiannual:6,annual:12}[frequency]||1;
const first=new Date(y,m-1+months,1,12);
const last=new Date(first.getFullYear(),first.getMonth()+1,0,12).getDate();
return `${first.getFullYear()}-${String(first.getMonth()+1).padStart(2,'0')}-${String(Math.min(day,last)).padStart(2,'0')}`}
async function runRecurringExpenses(){const today=new Date().toISOString().slice(0,10);
const items=await RecurringExpenses.findAll({where:{status:'active'}});
for(const item of items){let next=item.next_occurrence;
while(next&&next<=today&&(!item.end_date||next<=item.end_date)){const exists=await Transactions.findOne({where:{user_id:item.user_id,account_id:item.account_id,category_id:item.category_id,type:'expense',description:item.description,amount:item.amount,competence_date:next,due_date:next}});
if(!exists)await Transactions.create({user_id:item.user_id,account_id:item.account_id,category_id:item.category_id,type:'expense',description:item.description,amount:item.amount,competence_date:next,due_date:next,status:'pending'});
next=addFrequency(next,item.frequency)}
const status=item.end_date&&next>item.end_date?'ended':item.status;
await item.update({next_occurrence:next,status})}}
module.exports={runRecurringExpenses};

