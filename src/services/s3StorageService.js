/**
 * S3 Storage Service
 * Handles image upload/delete to AWS S3
 */

const { PutObjectCommand, DeleteObjectCommand, HeadBucketCommand } = require('@aws-sdk/client-s3');
const { v4: uuidv4 } = require('uuid');
const awsConfig = require('../config/awsConfig');

class S3StorageService {
    constructor() {
        this.s3Client = awsConfig.getS3Client();
        this.bucketName = awsConfig.getBucketName();
    }

    /**
     * Upload image to S3
     * @param {Buffer} fileBuffer - File content
     * @param {string} originalName - Original filename
     * @returns {Promise<Object>} { success, key, url, error }
     */
    async uploadImage(fileBuffer, originalName) {
        try {
            // Generate unique key để tránh conflict
            const fileExtension = originalName.split('.').pop();
            const fileName = `${uuidv4()}.${fileExtension}`;
            const key = `products/${fileName}`;

            const params = {
                Bucket: this.bucketName,
                Key: key,
                Body: fileBuffer,
                ContentType: this.getContentType(fileExtension),
                Metadata: {
                    'uploaded-at': new Date().toISOString(),
                }
            };

            await this.s3Client.send(new PutObjectCommand(params));

            return {
                success: true,
                key: key,
                url: awsConfig.getS3Url(key),
                fileName: fileName
            };
        } catch (error) {
            console.error('S3 Upload Error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Delete image from S3
     * @param {string} key - S3 object key
     * @returns {Promise<Object>} { success, error }
     */
    async deleteImage(key) {
        try {
            if (!key) {
                return { success: false, error: 'Key không được cung cấp' };
            }

            const params = {
                Bucket: this.bucketName,
                Key: key
            };

            await this.s3Client.send(new DeleteObjectCommand(params));

            return {
                success: true,
                message: 'Ảnh đã được xóa thành công'
            };
        } catch (error) {
            console.error('S3 Delete Error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Check if bucket exists
     * @returns {Promise<boolean>}
     */
    async checkBucketExists() {
        try {
            await this.s3Client.send(new HeadBucketCommand({
                Bucket: this.bucketName
            }));
            return true;
        } catch (error) {
            console.error('Bucket check error:', error);
            return false;
        }
    }

    /**
     * Get content type based on file extension
     */
    getContentType(extension) {
        const types = {
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'png': 'image/png',
            'gif': 'image/gif',
            'webp': 'image/webp'
        };
        return types[extension.toLowerCase()] || 'image/jpeg';
    }
}

module.exports = new S3StorageService();