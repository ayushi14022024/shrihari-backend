'use strict';
const libraryModel = require('../models/library');
let instance;
/*********************************************
 * METHODS FOR HANDLING library MODEL QUERIES
 *********************************************/
class library {
    constructor() {
        //if library instance already exists then return
        if(instance) {
            return instance;
        }
        this.instance = this;
        this._libraryController = libraryModel;
    }
    createlibrary(libraryObj) {
        let model = new this._libraryController(libraryObj);
        return model.save(libraryObj);
    }
    getlibraryDetailsByQuery(query,projection = {}){
        return this._libraryController.find(query, projection);
    } 

    getlibraryDetailsById(libraryId, projection) {
        if (projection) {
            return this._libraryController.findOne({ _id: libraryId }, projection);
        }
        return this._libraryController.findOne({ _id: libraryId });
    }
    updatelibraryDetailsById(libraryId, updatedObj) {
        return this._libraryController.findByIdAndUpdate(libraryId, { $set : updatedObj });
    }
    updatelibraryByQuery(query, updatedObj, option) {
        return this._libraryController.updateMany(query, { $set: updatedObj }, option);
    }
    deletelibraryById(libraryId) {
        return this._libraryController.findByIdAndRemove(libraryId);
    }
}
module.exports = new library();
