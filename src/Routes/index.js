
'use strict';
/******************************************************************
 * EXPRESS ROUTING TO REDIRECT USER REQUEST TO THE GIVEN CONTROLLER
********************************************************************/
const adminRoutes = require('./Admin/admin.routes');


const responseHelper = require('../services/customResponse');
const exp = require('express');
const path = require('path');

module.exports = (app) => {
    app.set("view engine", "ejs");


    const uploadsPath = path.join(__dirname, '../uploads');
    app.use('/uploads', exp.static(uploadsPath));

    
    // Serve static files for admin-panel
    app.use('/admin-panel', exp.static(path.join(__dirname, "../../public/admin-panel"), {
        maxAge: '1y',
    }));

    // Serve static files for quran_web
    app.use('/web', exp.static(path.join(__dirname, "../../nw_website"), {
        maxAge: '1y',
    }));

    // Serve index.html for admin-panel
    app.get('/admin-panel/*', (req, res) => {
        res.status(200).sendFile(path.join(__dirname, "../../public/admin-panel", "index.html"));
    });

    // Serve index.html for quran_web
    app.get('/web/*', (req, res) => {
        res.status(200).sendFile(path.join(__dirname, "../../nw_website", "index.html"));
    });

    // CORS middleware
    app.use((req, res, next) => {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET,POST,DELETE,PUT,PATCH,OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,token');
        next();
    });

    /**
     * Handling the Default Route
     */
    // Commented out as per your provided code
    
    app.get('/', (req, res) => {
        let responseData = {};
        responseData.msg = 'UnAuthorized Access';
        return responseHelper.error(res, responseData);
    });
   

    /**
     * Handling Admin and User Routes with the defined path for usage
     */
    //  app.use('/', adminRoutes(app));
    app.use('/admin', adminRoutes(app));


    /**
     * Handling Undefined Routes
     */
    app.get('*', (req, res) => {
        let responseData = {};
        responseData.msg = 'UnAuthorized Access';
        return responseHelper.error(res, responseData);
    });

    /**
     * Error Handling Middleware
     */
    app.use((err, req, res, next) => {
        res.status(500).send(err?.error?.message ?? err?.message ?? 'Internal Server Error');
    });
};
