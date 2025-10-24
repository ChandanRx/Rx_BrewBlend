import multer from 'multer'
import { CloudinaryStorage } from 'multer-storage-cloudinary'
import cloudinary from '../config/cloudinary.js'

const storage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: "Brewblend_Profiles",
        allowed_formats: ["jpg", "png", "jpeg"],
        transformation: [{ width: 1024, height: 1024, crop: "limit" }]
}
})
const upload = multer({ storage })


export default upload;

