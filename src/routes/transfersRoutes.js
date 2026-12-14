const r=require('express').Router(),c=require('../controllers/transfersController');r.get('/',c.list);r.post('/',c.create);r.get('/:id',c.get);r.delete('/:id',c.cancel);module.exports=r;
