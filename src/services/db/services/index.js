'use strict';

/***********************************************
 * SERVICE FOR HANDLING MONGODB QUERIES
 ***********************************************/
module.exports = {
	


	AdminVerification:require('./admin.verification.service'),
	Admin: require('./admin.service'),
		Contact:require("./contact.service"),
			query:require("./query.service"),
	library:require("./library.service"),
	clothes:require("./clothes.service"),
	coins:require("./coins.service"),
    jewellary:require("./jewellary.service"),
	Banner:require("./banner.service"),
};
