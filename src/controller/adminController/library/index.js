
'use strict';
const logger = require('../../../services/logger');
const log = new logger('adminlibraryController').getChildLogger();
const dbService = require('../../../services/db/services');
const bcrypt = require('bcryptjs');
const jwtService = require('../../../services/jwt');
const responseHelper = require('../../../services/customResponse');
const adminDbHandler = dbService.Admin;
const config = require('../../../config/environments');
const { query } = require('express');
const libraryDbHandler = dbService.library;

module.exports = {
    get_all_admin_library: async (req, res) => {
        let responseData = {};
        try {
            let getlibraryList = await libraryDbHandler.getlibraryDetailsByQuery({}, { admin_password: 0 });
            responseData.msg = "Data fetched successfully.";
            responseData.data = getlibraryList;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch data with error::', error);
            responseData.msg = 'failed to fetch data';
            return responseHelper.error(res, responseData);
        }
    },
    // ✅ Add Library API
add_admin_library: async (req, res) => {
  try {
    let responseData = {};

    // body se fields
    const {
      library_name,
      facilities,
      fee_structure
    } = req.body;


    // iska use tb krna h jab url pr dena save krvana ho
    //  const images = req.files && req.files["images"]
    //   ? req.files["images"].map(file => `${process.env.BASE_URL}/uploads/${file.filename}`) // multer se path milega
    //   : [];

    // ✅ files se images aur videos extract karna
    const images = req.files && req.files["images"]
      ? req.files["images"].map(file => `${process.env.BASE_URL}/uploads/${file.filename}`) // multer se path milega
      : [];

    const vedios = req.files && req.files["vedios"]
      ? req.files["vedios"].map(file => `${process.env.BASE_URL}/uploads/${file.filename}`)
      : [];

    // ✅ final object
    const newlibrary = {
      library_name: library_name || '',
      facilities: facilities ? (Array.isArray(facilities) ? facilities : [facilities]) : [],
      fee_structure: fee_structure ? JSON.parse(fee_structure) : [],  // agar frontend se array aa raha hai to parse karna
      images: images,
      vedios: vedios
    };

    // DB save
    const createdlibrary = await libraryDbHandler.createlibrary(newlibrary);

    if (!createdlibrary) {
      responseData.msg = "Failed to create library.";
      return responseHelper.error(res, responseData);
    }

    log.info('library created in the database collection', createdlibrary);
    responseData.msg = "Library created successfully.";
    responseData.data = createdlibrary;
    return responseHelper.success(res, responseData);

  } catch (error) {
    log.error('Failed to create library with error:', error);
    let responseData = { msg: 'Failed to create library.' };
    return responseHelper.error(res, responseData);
  }
},

    get_admin_single_library: async (req, res) => {
        try {
            let responseData = {};
            const _id = req.params._id;
            const library = await libraryDbHandler.getlibraryDetailsById(_id);
            if (!library) {
                responseData.msg = "No Such library exists"
                return responseHelper.error(res, responseData);
            }
            responseData.msg = "Data Fetched Successfully.";
            responseData.data = library;
            return responseHelper.success(res, responseData);
        } catch (error) {
            log.error('failed to fetch  library data with error::', error);
            responseData.msg = 'failed to fetch library data'
            return responseHelper.error(res, responseData);
        }
    },

update_admin_library: async (req, res) => {
  try {
    log.info('Received request for update library:', req.body);
    let responseData = {};
    const _id = req.params._id;

    // Body se values nikal lo
    let { library_name, facilities, fee_structure, images, vedios } = req.body;

    // ✅ Agar string hai to parse karo
    if (typeof fee_structure === "string") {
      try {
        fee_structure = JSON.parse(fee_structure);
      } catch {
        fee_structure = [];
      }
    }
    if (typeof facilities === "string") {
      try {
        facilities = JSON.parse(facilities);
      } catch {
        facilities = [];
      }
    }

    // ✅ Ensure arrays
    if (!Array.isArray(images)) {
      images = images ? [images] : [];
    }
    if (!Array.isArray(vedios)) {
      vedios = vedios ? [vedios] : [];
    }

    // ✅ Files se naye images/videos nikalo
    const uploadedImages = req.files && req.files["images"]
      ? req.files["images"].map(file => `${process.env.BASE_URL}/uploads/${file.filename}`)
      : [];

    const uploadedVedios = req.files && req.files["vedios"]
      ? req.files["vedios"].map(file => `${process.env.BASE_URL}/uploads/${file.filename}`)
      : [];

    // ✅ Final arrays (body URLs + uploaded files)
    const finalImages = [...images, ...uploadedImages];
    const finalVedios = [...vedios, ...uploadedVedios];

    // ✅ Update object
    const updatelibrary = {
      library_name,
      facilities,
      fee_structure,
      images:finalImages,
      vedios:finalVedios
    };
   

    console.log("Final Update Payload >>>", updatelibrary);

    // ✅ Update DB
    const updatedlibrary = await libraryDbHandler.updatelibraryDetailsById(
      _id,
      updatelibrary
    );

    if (!updatedlibrary) {
      responseData.msg = "Library not found";
      return responseHelper.error(res, responseData);
    }

    log.info("Library updated successfully", updatedlibrary);
    responseData.msg = "Library data updated successfully.";
    responseData.data = updatedlibrary;
    return responseHelper.success(res, responseData);

  } catch (error) {
    log.error("Failed to update library with error:", error);
    let responseData = { msg: "Failed to update library." };
    return responseHelper.error(res, responseData);
  }
}

,

    
    delete_library_Account : async (req,res) =>{
        let user = req.user;
        let id = req.params._id;
        log.info('Recieved request for Delete Account:', req.user);
        let responseData = {};
        try {
            let userData = await libraryDbHandler.getlibraryDetailsById(id);
            if(!userData) {
                responseData.msg = `account does not exist.`;
                return responseHelper.error(res, responseData);
            }

            let accountDeleted = await libraryDbHandler.deletelibraryById(id)
            if(!accountDeleted) {
                responseData.msg = `error while deleting the account.`;
                return responseHelper.error(res, responseData);
            }
    
            responseData.msg = `library Deleted Sucessfully.`;
            return responseHelper.success(res, responseData);

        } catch (error) {
            log.error('failed to update with error::', error);
            responseData.msg = 'failed to update data';
            return responseHelper.error(res, responseData);
        }
    }
};