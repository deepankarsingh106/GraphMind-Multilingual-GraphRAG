import React, { useRef, useState } from 'react';
import { Upload, FileUp, AlertCircle, Search, Loader2 } from 'lucide-react';
import DocumentList from '../components/DocumentList';

const ACCEPTED_EXTENSIONS = ['.pdf', '.txt'];

export default function DocumentsPage({
  documents,
  onUploadFiles,
  onDeleteDocument,
  isUploading,
  uploadError,
  searchQuery,
  onSearchChange,
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState('');

  const validateAndUpload = (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0 || isUploading) return;

    const validFiles = [];
    const invalidNames = [];

    files.forEach((file) => {
      const lower = file.name.toLowerCase();
      const isSupported = ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
      if (isSupported) {
        validFiles.push(file);
      } else {
        invalidNames.push(file.name);
      }
    });

    if (invalidNames.length > 0) {
      setValidationError(
        `Unsupported file format (${invalidNames.join(', ')}). Only PDF and TXT files are supported.`
      );
    } else {
      setValidationError('');
    }

    if (validFiles.length > 0) {
      onUploadFiles(validFiles);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    validateAndUpload(e.dataTransfer.files);
  };

  const handleFileChange = (e) => {
    validateAndUpload(e.target.files);
    e.target.value = '';
  };

  const displayError = validationError || uploadError;

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#F1F5F9]">
            Document Management
          </h2>
          <p className="mt-0.5 text-sm text-[#94A3B8]">
            Upload PDF or TXT files to extract text, generate embeddings, and index in FAISS.
          </p>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt,application/pdf,text/plain"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg bg-[#818CF8] px-4 py-2 text-sm font-medium text-[#0B1120] hover:bg-[#939DFB] disabled:opacity-60 transition-colors"
          >
            {isUploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {isUploading ? 'Indexing...' : 'Upload Documents'}
          </button>
        </div>
      </div>

      {/* Drag and drop area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isUploading && fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !isUploading) {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className={`cursor-pointer rounded-xl border-2 border-dashed px-6 py-9 text-center transition-colors ${
          isDragging
            ? 'border-[#818CF8] bg-[#818CF8]/10'
            : 'border-[#263449] bg-[#151F32] hover:border-[#38BDF8]/50 hover:bg-[#1B2940]/50'
        }`}
      >
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg border border-[#263449] bg-[#1B2940] text-[#818CF8]">
          {isUploading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <FileUp className="h-5 w-5" />
          )}
        </div>
        <p className="mt-3 text-sm font-medium text-[#F1F5F9]">
          {isUploading
            ? 'Extracting text and indexing vectors...'
            : 'Drag and drop your files here, or click to browse'}
        </p>
        <p className="mt-1 text-xs text-[#94A3B8]">
          Supported formats: PDF and TXT
        </p>
      </div>

      {displayError && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{displayError}</span>
        </div>
      )}

      {/* Mobile search filter */}
      <div className="relative sm:hidden">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
          placeholder="Filter uploaded documents..."
          className="h-10 w-full rounded-lg border border-[#263449] bg-[#151F32] pl-9 pr-3 text-sm text-[#F1F5F9] placeholder-[#94A3B8] focus:border-[#818CF8] focus:outline-none"
        />
      </div>

      {/* Uploaded documents list */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-[#F1F5F9]">
            Uploaded Documents ({documents.length})
          </h3>
        </div>
        <DocumentList
          documents={documents}
          onDelete={onDeleteDocument}
          searchQuery={searchQuery}
        />
      </div>
    </div>
  );
}
