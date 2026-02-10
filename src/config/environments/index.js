
require('dotenv').config()

/*************************
 * ENVIRONMENT VARIABLES 
 **************************/
module.exports = {
    databaseUrl: 'mongodb://0.0.0.0:27017/Shri_Hari',
    // databaseUrl: process.env.databaseUrl,
    BaseUrl: 'http://localhost:10052',
    jwtTokenInfo: {
        secretKey: '',
        issuer: '',
        audience: '',
        algorithm: '',
        expiresIn: ''
    },
    adminJwtTokenInfo: {
        secretKey: '',
        issuer: '',
        audience: '',
        algorithm: '',
        expiresIn: ''
    },
    emailTokenInfo: {
        secretKey: '',
        issuer: '',
        audience: '',
        algorithm: '',
        expiresIn: ''
    },
    mobileTokenInfo: {
        secretKey: '',
        issuer: '',
        audience: '',
        algorithm: '',
        expiresIn: ''
    },
    passwordResetTokenInfo: {
        secretKey: '',
        issuer: '',
        audience: '',
        algorithm: '',
        expiresIn: ''
    },
    emailServiceInfo: {
        senderEmail: '',
        senderPassword: '',
        service: ''
    },

   
    bcrypt: {
        saltValue: 8
    },
    crypto: {
        secretKey: '&Descryption'
    },
    aws: {
        accessKeyId: '',
        secretAccessKey: '',
        region: 'us-east-1',
        s3Bucket: 'fetch-delivery',
        s3AvatarBucket: 'fetch-avatar'
    },
    socialLogin: {
        google_client_id: '',
        facebook_client_id: '',
        facebook_client_secret: ''
    },
    upload_path: 'public/uploads',
    /**
     * Payumoney setup
     * */
};