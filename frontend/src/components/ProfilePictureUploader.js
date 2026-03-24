import React, { useState, useCallback } from "react";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
  Box,
  Slider,
} from "@mui/material";
import Cropper from "react-easy-crop";

function getCroppedImg(imageSrc, crop, zoom) {
  const canvas = document.createElement("canvas");
  const img = new Image();
  img.src = imageSrc;
  const scale = img.naturalWidth / img.width;

  return new Promise((resolve) => {
    img.onload = () => {
      const ctx = canvas.getContext("2d");
      canvas.width = crop.width * scale;
      canvas.height = crop.height * scale;
      ctx.drawImage(
        img,
        crop.x * scale,
        crop.y * scale,
        crop.width * scale,
        crop.height * scale,
        0,
        0,
        crop.width * scale,
        crop.height * scale
      );
      resolve(canvas.toDataURL("image/jpeg"));
    };
  });
}

const ProfilePictureUploader = ({ currentImage, onUpload }) => {
  const [open, setOpen] = useState(false);
  const [imageSrc, setImageSrc] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const handleFileChange = async (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.addEventListener("load", () => {
        setImageSrc(reader.result);
        setOpen(true);
      });
      reader.readAsDataURL(file);
    }
  };

  const onCropComplete = useCallback((_, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleSave = async () => {
    const croppedImage = await getCroppedImg(imageSrc, croppedAreaPixels, zoom);
    onUpload(croppedImage);
    setOpen(false);
  };

  return (
    <>
      <Box component="label" sx={{ cursor: "pointer" }}>
        <img
          src={currentImage}
          alt="Profile"
          style={{ width: 40, height: 40, borderRadius: "50%" }}
        />
        <input
          type="file"
          hidden
          accept="image/*"
          onChange={handleFileChange}
        />
      </Box>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Crop Profile Picture</DialogTitle>
        <DialogContent>
          {imageSrc && (
            <Box sx={{ position: "relative", height: 400, background: "#333" }}>
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            </Box>
          )}
          <Slider
            value={zoom}
            min={1}
            max={3}
            step={0.1}
            onChange={(e, z) => setZoom(z)}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default ProfilePictureUploader;
