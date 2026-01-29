/**
 * AWS Configuration Service
 * Configures AWS SDK with IAM Role support
 * 
 * Khi chạy trên EC2 với IAM Role:
 * - SDK tự động lấy credentials từ instance metadata
 * - Không cần hardcode access key/secret key
 */

require('dotenv').config();
const { S3Client } = require('@aws-sdk/client-s3');

class AWSConfig {
    constructor() {
        // Configuration từ environment variables
        this.region = process.env.AWS_REGION || 'ap-southeast-1';
        this.bucketName = process.env.S3_BUCKET_NAME || 'ecommerce-lab04-images';

        // Initialize S3 Client
        // Nếu AWS_ACCESS_KEY_ID và AWS_SECRET_ACCESS_KEY không set,
        // SDK sẽ tự động dùng IAM Role (khi chạy trên EC2)
        this.s3Client = new S3Client({
            region: this.region,
            // Credentials sẽ tự động load từ:
            // 1. Environment variables (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY)
            // 2. AWS credentials file (~/.aws/credentials)
            // 3. IAM Role (nếu chạy trên EC2)
            // 4. Instance metadata service (EC2 only)
        });
    }

    /**
     * Get S3 Client
     */
    getS3Client() {
        return this.s3Client;
    }

    /**
     * Get Bucket Name
     */
    getBucketName() {
        return this.bucketName;
    }

    /**
     * Get AWS Region
     */
    getRegion() {
        return this.region;
    }

    /**
     * Get S3 URL for a key
     */
    getS3Url(key) {
        // Cloudfront or S3 direct URL
        return `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${key}`;
    }
}

module.exports = new AWSConfig();