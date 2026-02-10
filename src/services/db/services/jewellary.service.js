'use strict';
const jewellaryModel = require('../models/jewellary');
let instance;
/*********************************************
 * METHODS FOR HANDLING jewellary MODEL QUERIES
 *********************************************/
class jewellary {
	constructor() {
		//if jewellary instance already exists then return
		if(instance) {
			return instance;
		}
		this.instance = this;
		this._jewellaryController = jewellaryModel;
	}
	createjewellary(jewellaryObj) {
		let model = new this._jewellaryController(jewellaryObj);
		return model.save(jewellaryObj);
	}
	getjewellaryDetailsByQuery(query,projection = {}){
		return this._jewellaryController.find(query, projection);
	} 

	getjewellaryDetailsById(jewellaryId, projection) {
		if (projection) {
			return this._jewellaryController.findOne({ _id: jewellaryId }, projection);
		}
		return this._jewellaryController.findOne({ _id: jewellaryId });
	}
	updatejewellaryDetailsById(jewellaryId, updatedObj) {
		return this._jewellaryController.findByIdAndUpdate(jewellaryId, { $set : updatedObj });
	}
	updatejewellaryByQuery(query, updatedObj, option) {
		return this._jewellaryController.updateMany(query, { $set: updatedObj }, option);
	}
	deletejewellaryById(jewellaryId) {
		return this._jewellaryController.findByIdAndRemove(jewellaryId);
	}
}
module.exports = new jewellary();
