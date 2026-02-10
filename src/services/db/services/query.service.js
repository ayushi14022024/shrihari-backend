'use strict';
const queryModel = require('../models/query');
let instance;
/*********************************************
 * METHODS FOR HANDLING query MODEL QUERIES
 *********************************************/
class query {
    constructor() {
        //if query instance already exists then return
        if(instance) {
            return instance;
        }
        this.instance = this;
        this._queryController = queryModel;
    }
    createquery(queryObj) {
        let model = new this._queryController(queryObj);
        return model.save(queryObj);
    }
    getqueryDetailsByQuery(query,projection = {}){
        return this._queryController.find(query, projection);
    } 

    getqueryDetailsById(queryId, projection) {
        if (projection) {
            return this._queryController.findOne({ _id: queryId }, projection);
        }
        return this._queryController.findOne({ _id: queryId });
    }
    updatequeryDetailsById(queryId, updatedObj) {
        return this._queryController.findByIdAndUpdate(queryId, { $set : updatedObj });
    }
    updatequeryByQuery(query, updatedObj, option) {
        return this._queryController.updateMany(query, { $set: updatedObj }, option);
    }
    deletequeryById(queryId) {
        return this._queryController.findByIdAndRemove(queryId);
    }
}
module.exports = new query();
