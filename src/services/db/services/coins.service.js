'use strict';
const coinsModel = require('../models/coins');
let instance;
/*********************************************
 * METHODS FOR HANDLING coins MODEL QUERIES
 *********************************************/
class coins {
    constructor() {
        //if coins instance already exists then return
        if(instance) {
            return instance;
        }
        this.instance = this;
        this._coinsController = coinsModel;
    }
    createcoins(coinsObj) {
        let model = new this._coinsController(coinsObj);
        return model.save(coinsObj);
    }
    getcoinsDetailsByQuery(query,projection = {}){
        return this._coinsController.find(query, projection);
    } 

    getcoinsDetailsById(coinsId, projection) {
        if (projection) {
            return this._coinsController.findOne({ _id: coinsId }, projection);
        }
        return this._coinsController.findOne({ _id: coinsId });
    }
    updatecoinsDetailsById(coinsId, updatedObj) {
        return this._coinsController.findByIdAndUpdate(coinsId, { $set : updatedObj });
    }
    updatecoinsByQuery(query, updatedObj, option) {
        return this._coinsController.updateMany(query, { $set: updatedObj }, option);
    }
    deletecoinsById(coinsId) {
        return this._coinsController.findByIdAndRemove(coinsId);
    }
}
module.exports = new coins();
