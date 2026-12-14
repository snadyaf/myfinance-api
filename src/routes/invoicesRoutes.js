const r=require('express').Router(),c=require('../controllers/invoicesController');r.get('/:id',c.get);r.patch('/:id/pay',c.pay);module.exports=r;
