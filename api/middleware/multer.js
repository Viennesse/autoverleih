
import multer from "multer"
import * as path from 'path'
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);


const destinationPath = join(__dirname, '../uploaded/carImages');


const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, destinationPath)
    },
    filename: function (req, file, cb) {
      cb(null, file.fieldname + "-" + new Date().getTime() + path.extname(file.originalname))
    }
  })

  const fileFilter = (req, file, cb) => {

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
 
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true); 
    } else {
      cb(null, false); 
    }
  };


export const upload = multer({ storage, fileFilter,  limits: { files: 6 } })



