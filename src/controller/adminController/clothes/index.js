
'use strict';
const logger = require('../../../services/logger');
const log = new logger('adminclothesController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const adminDbHandler = dbService.Admin;
const config = require('../../../config/environments');
const { query } = require('express');
const clothesDbHandler = dbService.clothes;

module.exports = {
  get_all_admin_clothes: async (req, res) => {
    let responseData = {};
    try {
      let getclothesList = await clothesDbHandler.getclothesDetailsByQuery({}, { admin_password: 0 });
      responseData.msg = "Data fetched successfully.";
      responseData.data = getclothesList;
      return responseHelper.success(res, responseData);
    } catch (error) {
      log.error('failed to fetch data with error::', error);
      responseData.msg = 'failed to fetch data';
      return responseHelper.error(res, responseData);
    }
  },
  // ✅ Add clothes API
  add_admin_clothes: async (req, res) => {
    try {
      let responseData = {};

      const { clothes_store_name, clothes_details } = req.body;

      // Validation: clothes_details required
      if (!clothes_details) {
        responseData.msg = "clothes_details is required.";
        return responseHelper.error(res, responseData);
      }

      // Parse if string
      let parsedDetails = clothes_details;
      if (typeof clothes_details === "string") {
        parsedDetails = JSON.parse(clothes_details);
      }

      if (!Array.isArray(parsedDetails) || parsedDetails.length === 0) {
        responseData.msg = "At least one clothes detail is required.";
        return responseHelper.error(res, responseData);
      }

      // ✅ Files handle karo (images, vedios)
      const images = req.files && req.files["images"]
        ? req.files["images"].map(file => file.path)
        : [];

      const vedios = req.files && req.files["vedios"]
        ? req.files["vedios"].map(file => file.path)
        : [];

      // ✅ Duplicate check (gender_type + clothes_type)
      let seen = new Set();
      for (let cloth of parsedDetails) {
        let key = `${cloth.gender_type}_${cloth.clothes_type}`;
        if (seen.has(key)) {
          responseData.msg = `Duplicate entry found for gender_type "${cloth.gender_type}" and clothes_type "${cloth.clothes_type}".`;
          return responseHelper.error(res, responseData);
        }
        seen.add(key);
      }

      // ✅ Final clothes_details bana do
      const finalClothesDetails = parsedDetails.map((cloth, index) => ({
        gender_type: cloth.gender_type,
        clothes_type: cloth.clothes_type,
        images: images.length > 0 ? images : (cloth.images || []),
        vedios: vedios.length > 0 ? vedios : (cloth.vedios || [])
      }));

      // ✅ New object
      const newclothes = {
        clothes_store_name: clothes_store_name || '',
        clothes_details: finalClothesDetails
      };

      // DB save
      const createdclothes = await clothesDbHandler.createclothes(newclothes);

      if (!createdclothes) {
        responseData.msg = "Failed to create clothes.";
        return responseHelper.error(res, responseData);
      }

      log.info('clothes created in the database collection', createdclothes);
      responseData.msg = "Clothes created successfully.";
      responseData.data = createdclothes;
      return responseHelper.success(res, responseData);

    } catch (error) {
      log.error('Failed to create clothes with error:', error);
      let responseData = { msg: 'Failed to create clothes.' };
      return responseHelper.error(res, responseData);
    }
  },
  get_admin_single_clothes: async (req, res) => {
    try {
      let responseData = {};
      const _id = req.params._id;
      const clothes = await clothesDbHandler.getclothesDetailsById(_id);
      if (!clothes) {
        responseData.msg = "No Such clothes exists"
        return responseHelper.error(res, responseData);
      }
      responseData.msg = "Data Fetched Successfully.";
      responseData.data = clothes;
      return responseHelper.success(res, responseData);
    } catch (error) {
      log.error('failed to fetch  clothes data with error::', error);
      responseData.msg = 'failed to fetch clothes data'
      return responseHelper.error(res, responseData);
    }
  },

update_admin_clothes: async (req, res) => {
  try {
    const _id = req.params._id;
    let { clothes_store_name, clothes_details } = req.body;

    // clothes_details parse
    if (typeof clothes_details === "string") {
      try {
        clothes_details = JSON.parse(clothes_details);
      } catch {
        clothes_details = [];
      }
    }

    if (!Array.isArray(clothes_details)) {
      clothes_details = clothes_details ? [clothes_details] : [];
    }

    // Files multer.any() se aati hain
    const uploadedFiles = req.files || []; // array of all files

    // Final clothes_details
    const finalClothesDetails = clothes_details.map((cloth, idx) => {
      let images = Array.isArray(cloth.images) ? cloth.images.filter(x => typeof x === "string") : [];
      let vedios = Array.isArray(cloth.vedios) ? cloth.vedios.filter(x => typeof x === "string") : [];

      uploadedFiles.forEach(file => {
        const match = file.fieldname.match(/clothes_details\[(\d+)\]\.(images|vedios)/);
        if (match) {
          const index = parseInt(match[1]);
          const type = match[2]; 
          if (index === idx) {
            if (type === "images") {
              images.push(`${process.env.BASE_URL}/uploads/${file.filename}`);
            } else {
              vedios.push(`${process.env.BASE_URL}/uploads/${file.filename}`);
            }
          }
        }
      });

      return {
        gender_type: String(cloth.gender_type || ""),
        clothes_type: String(cloth.clothes_type || ""),
        images,
        vedios,
      };
    });

    // ✅ Duplicate check (gender_type + clothes_type unique hona chahiye)
    const seen = new Set();
    for (const cloth of finalClothesDetails) {
      const key = `${cloth.gender_type.toLowerCase()}|${cloth.clothes_type.toLowerCase()}`;
      if (seen.has(key)) {
        return responseHelper.error(res, {
          msg: `Duplicate entry not allowed for Gender: ${cloth.gender_type}, Clothes Type: ${cloth.clothes_type}`
        });
      }
      seen.add(key);
    }

    const updateclothes = {
      clothes_store_name: clothes_store_name || "",
      clothes_details: finalClothesDetails,
    };

    const updatedclothes = await clothesDbHandler.updateclothesDetailsById(
      _id,
      updateclothes
    );

    if (!updatedclothes) {
      return responseHelper.error(res, { msg: "Clothes not found" });
    }

    return responseHelper.success(res, {
      msg: "Clothes data updated successfully.",
      data: updatedclothes,
    });
  } catch (error) {
    console.error("Failed to update clothes with error:", error);
    return responseHelper.error(res, { msg: "Failed to update clothes." });
  }
}

,
  delete_clothes_Account: async (req, res) => {
    let user = req.user;
    let id = req.params._id;
    log.info('Recieved request for Delete Account:', req.user);
    let responseData = {};
    try {
      let userData = await clothesDbHandler.getclothesDetailsById(id);
      if (!userData) {
        responseData.msg = `account does not exist.`;
        return responseHelper.error(res, responseData);
      }

      let accountDeleted = await clothesDbHandler.deleteclothesById(id)
      if (!accountDeleted) {
        responseData.msg = `error while deleting the account.`;
        return responseHelper.error(res, responseData);
      }

      responseData.msg = `clothes Deleted Sucessfully.`;
      return responseHelper.success(res, responseData);

    } catch (error) {
      log.error('failed to update with error::', error);
      responseData.msg = 'failed to update data';
      return responseHelper.error(res, responseData);
    }
  }
};