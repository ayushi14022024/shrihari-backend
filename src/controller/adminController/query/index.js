
'use strict';
const logger = require('../../../services/logger');
const log = new logger('adminqueryController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const adminDbHandler = dbService.Admin;
const config = require('../../../config/environments');
const { query } = require('express');
const queryDbHandler = dbService.query;

module.exports = {
    get_all_admin_query: async (req, res) => {
        let responseData = {};
        try {
            let getqueryList = await queryDbHandler.getqueryDetailsByQuery({}, { admin_password: 0 });
            responseData.msg = "Data fetched successfully.";
            responseData.data = getqueryList;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch data with error::', error);
            responseData.msg = 'failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },
    add_admin_query: async (req, res) => {
        try {
            let responseData = {};
            let email = req.body.email;
            let Query= req.body.subject;
    
            const newquery = {
                designation: req.body.designation,
                name: req.body.name,
                email: req.body.email,
                subject: req.body.subject
            };
    
            // const emailQuery = { email };
            // const QueryQuery = { subject: Query};
    
            // const existingqueryByEmail = await queryDbHandler.getqueryDetailsByQuery(emailQuery);
            // const existingqueryByQuery= await queryDbHandler.getqueryDetailsByQuery(QueryQuery);
    
            // if (existingqueryByEmail.length > 0) {
            //     responseData.msg = "Email already exists.";
            //     return responseHelper.error(res, responseData);
            // }
    
            // if (existingqueryByQuery.length > 0) {
            //     responseData.msg = "Querynumber already exists.";
            //     return responseHelper.error(res, responseData);
            // }
    
            const createdquery = await queryDbHandler.createquery(newquery);
    
            if (!createdquery) {
                responseData.msg = "Failed to create query.";
                return responseHelper.error(res, responseData);
            }
    
            log.info('query created in the database collection', createdquery);
            responseData.msg = "Feedback Submit Successfully.";
            return responseHelper.success(res, responseData);
    
        } catch (error) {
            log.error('Failed to create query with error:', error);
            responseData.msg = 'Failed to create query.';
            return responseHelper.error(res, responseData);
        }
    },
    
    
    
    get_admin_single_query: async (req, res) => {
        try {
            let responseData = {};
            const _id = req.params._id;
            const query = await queryDbHandler.getqueryDetailsById(_id);
            if (!query) {
                responseData.msg = "No Such query exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Fetched Successfully.";
            responseData.data = query;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  query data with error::', error);
            responseData.msg = 'failed to fetch query data'
            return responseHelper.error(res, responseData);
        }
    },
    update_admin_query: async (req, res) => {
        try {
            log.info('Received request for update query:', req.body);
            let responseData = {};
            const _id = req.params._id;
    
            const updatequery = {
                designation: req.body.designation,
                name: req.body.name,
                email: req.body.email,
                subject: req.body.subject
            };
    
            // Check if the new email already exists (excluding the current query being updated)
            const existingEmailQuery = { email: updatequery.email, _id: { $ne: _id } };
            const existingEmailquery = await queryDbHandler.getqueryDetailsByQuery(existingEmailQuery);
            if (existingEmailquery.length > 0) {
                responseData.msg = "Email already exists.";
                return responseHelper.error(res, responseData);
            }
    
            // Check if the new Querynumber already exists (excluding the current query being updated)
            const existingQueryQuery = { subject: updatequery.subject, _id: { $ne: _id } };
            const existingQueryquery = await queryDbHandler.getqueryDetailsByQuery(existingQueryQuery);
            if (existingQueryquery.length > 0) {
                responseData.msg = "Querynumber already exists.";
                return responseHelper.error(res, responseData);
            }
    
            const updatedquery = await queryDbHandler.updatequeryDetailsById(_id, updatequery);
    
            if (!updatedquery) {
                responseData.msg = "query not found";
                return responseHelper.error(res, responseData);
            }
    
            log.info('query updated in the database collection', updatedquery);
            responseData.msg = "query updated successfully.";
            return responseHelper.success(res, responseData);
    
        } catch (error) {
            log.error('Failed to update query with error:', error);
            responseData.msg = 'Failed to update query.';
            return responseHelper.error(res, responseData);
        }
    },
    
    delete_query_Account : async (req,res) =>{
        let user = req.user;
        let id = req.params._id;
        log.info('Recieved request for Delete Account:', req.user);
        let responseData = {};
        try {
            let userData = await queryDbHandler.getqueryDetailsById(id);
            if(!userData) {
                responseData.msg = `account does not exist.`;
                return responseHelper.error(res, responseData);
            }

            let accountDeleted = await queryDbHandler.deletequeryById(id)
            if(!accountDeleted) {
                responseData.msg = `error while deleting the account.`;
                return responseHelper.error(res, responseData);
            }
    
            responseData.msg = `query Deleted Sucessfully.`;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to update with error::', error);
            responseData.msg = 'failed to update data';
            return responseHelper.error(res, responseData);
        }
    }
};