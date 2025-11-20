import { styled } from '@mui/material/styles';
import Button from '@mui/material/Button';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';


const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1,
});

export default function InputFileUpload({ setFiles}) {


  const handleUploadFilesInput = (e) => {
    const files = Array.from(e.target.files)
    if(files.length <= 3 ) {
      setFiles(files)
    } else {
      e.target.value = ""
      alert("Max files to upload: 3")
    }
  }

    
  return (
    <div style={{display:"inline-flex", maxHeight:"40px", margin:"7px" }}>
      <Button
        size='small'
        component="label"
        role={undefined}
        disableRipple
        variant="contained"
        tabIndex={-1}
        startIcon={<CloudUploadIcon fontSize="small" />}
        sx={{backgroundColor:"#ff5a92", boxShadow:"none", "&:hover" : {backgroundColor:"#ff5a92",
         boxShadow:"none"} }}
      >
        Upload Files
        <VisuallyHiddenInput 
          type="file" 
          multiple={true}
          onChange={handleUploadFilesInput}
        />
      </Button>
    </div>
  );
}
 