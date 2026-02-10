'use strict';
const clothesModel = require('../models/clothes');
let instance;
/*********************************************
 * METHODS FOR HANDLING clothes MODEL QUERIES
 *********************************************/
class clothes {
    constructor() {
        //if clothes instance already exists then return
        if(instance) {
            return instance;
        }
        this.instance = this;
        this._clothesController = clothesModel;
    }
    createclothes(clothesObj) {
        let model = new this._clothesController(clothesObj);
        return model.save(clothesObj);
    }
    getclothesDetailsByQuery(query,projection = {}){
        return this._clothesController.find(query, projection);
    } 

    getclothesDetailsById(clothesId, projection) {
        if (projection) {
            return this._clothesController.findOne({ _id: clothesId }, projection);
        }
        return this._clothesController.findOne({ _id: clothesId });
    }
    updateclothesDetailsById(clothesId, updatedObj) {
        return this._clothesController.findByIdAndUpdate(clothesId, { $set : updatedObj });
    }
    updateclothesByQuery(query, updatedObj, option) {
        return this._clothesController.updateMany(query, { $set: updatedObj }, option);
    }
    deleteclothesById(clothesId) {
        return this._clothesController.findByIdAndRemove(clothesId);
    }
}
module.exports = new clothes();
