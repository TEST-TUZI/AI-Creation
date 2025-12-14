import React, { useState } from 'react';
import axios from 'axios';

function App() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [ocrText, setOcrText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file));
      setOcrText('');
      setError(null);
    }
  };

  const handleOcr = async () => {
    if (!selectedImage) return;

    setIsLoading(true);
    setError(null);
    
    const formData = new FormData();
    formData.append('file', selectedImage);

    try {
      const response = await axios.post('http://localhost:8000/ocr', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      setOcrText(response.data.text);
      
      if (response.data.error) {
         // Even if there is a partial error (like tesseract missing), we might get some text or message
         // But here my backend logic puts error message in 'text' field for Mock mode display
         // so we don't strictly need to set 'error' state unless it's a hard failure.
         // Let's just log it or maybe show a toast.
         console.warn("OCR Warning:", response.data.error);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Error processing image. Is the backend running?');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(ocrText);
    alert('Copied to clipboard!');
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">图片文字识别工具 (OCR Tool)</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column: Upload & Preview */}
          <div className="flex flex-col space-y-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors cursor-pointer relative flex flex-col items-center justify-center min-h-[200px]"
                 onClick={() => document.getElementById('fileInput')?.click()}
            >
              <input 
                type="file" 
                id="fileInput"
                accept="image/*" 
                onChange={handleImageChange} 
                className="hidden" 
              />
              {previewUrl ? (
                <img src={previewUrl} alt="Preview" className="max-h-64 mx-auto object-contain" />
              ) : (
                <div className="text-gray-500">
                  <p className="text-lg mb-2">点击上传图片</p>
                  <p className="text-sm">(支持 JPG, PNG, WEBP)</p>
                </div>
              )}
            </div>
            
            <button 
              onClick={handleOcr}
              disabled={!selectedImage || isLoading}
              className={`w-full py-2 px-4 rounded-md text-white font-semibold transition-colors ${
                !selectedImage || isLoading 
                  ? 'bg-gray-400 cursor-not-allowed' 
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {isLoading ? '识别中...' : '开始识别'}
            </button>

            {error && (
                <div className="bg-red-50 border-l-4 border-red-400 p-4">
                    <p className="text-sm text-red-700 whitespace-pre-wrap">
                        {error}
                    </p>
                </div>
            )}
          </div>

          {/* Right Column: Result */}
          <div className="flex flex-col h-full">
            <label className="block text-sm font-medium text-gray-700 mb-2">识别结果:</label>
            <textarea 
              value={ocrText}
              onChange={(e) => setOcrText(e.target.value)}
              className="flex-1 w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 resize-none font-mono text-sm min-h-[300px]"
              placeholder="识别后的文字将显示在这里..."
            />
            <div className="mt-4 flex justify-end space-x-3">
              <button 
                onClick={() => {
                    setOcrText('');
                    setPreviewUrl(null);
                    setSelectedImage(null);
                    setError(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                清空
              </button>
              <button 
                onClick={copyToClipboard}
                disabled={!ocrText}
                className={`px-4 py-2 rounded-md text-white transition-colors ${
                    !ocrText ? 'bg-gray-400' : 'bg-green-600 hover:bg-green-700'
                }`}
              >
                复制文本
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
