async function initModel() {
  // Load Edge Impulse WASM classifier
  const classifier = await window.EIClassifier();

  const resultElement = document.getElementById("result");

  // ================================
  // 📌 File Upload Classification
  // ================================
  document.getElementById("upload").addEventListener("change", async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const img = document.getElementById("preview");
    img.src = URL.createObjectURL(file);
    img.style.display = "block";

    img.onload = async () => {
      try {
        const features = await classifier.extractImageFeatures(img);
        const result = await classifier.classify(features);
        resultElement.innerText = JSON.stringify(result, null, 2);
      } catch (err) {
        console.error("Error in file upload classification:", err);
      }
    };
  });

  // ================================
  // 📌 Webcam Setup
  // ================================
  const video = document.getElementById("webcam");
  const canvas = document.getElementById("canvas");
  const captureBtn = document.getElementById("capture");

  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      video.srcObject = stream;
    } catch (err) {
      console.error("❌ Webcam access denied:", err);
    }
  } else {
    console.error("❌ getUserMedia not supported in this browser.");
  }

  // ================================
  // 📌 Capture & Predict from Webcam
  // ================================
  captureBtn.addEventListener("click", async () => {
    const ctx = canvas.getContext("2d");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const imgData = canvas.toDataURL("image/png");
    const tempImg = new Image();
    tempImg.src = imgData;

    tempImg.onload = async () => {
      try {
        const features = await classifier.extractImageFeatures(tempImg);
        const result = await classifier.classify(features);
        resultElement.innerText = JSON.stringify(result, null, 2);
      } catch (err) {
        console.error("Error in webcam capture classification:", err);
      }
    };
  });
}

// Start
initModel();
