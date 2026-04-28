"use client";

import { useState, useCallback, useRef } from "react";
import {
  Upload,
  Camera,
  FileText,
  Loader2,
  CheckCircle2,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Plus,
  Edit,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Sidebar from "@/components/layout/Sidebar";
import UrgencyBadge from "@/components/shared/UrgencyBadge";
import NeedTypeBadge from "@/components/shared/NeedTypeBadge";
import type { SurveyExtractedData, NeedType, UrgencyLevel } from "@/lib/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { useAuthContext } from "@/contexts/AuthContext";
import { useSurveys } from "@/hooks/useSurveys";
import ProtectedRoute from "@/components/ProtectedRoute";
import { addNeed, saveSurveyExtraction, uploadSurveyImage } from "@/lib/firebaseHelpers";

export default function UploadPage() {
  const { appUser } = useAuthContext();
  const { surveys, loading: loadingSurveys } = useSurveys();

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<SurveyExtractedData | null>(null);
  const [rawTextOpen, setRawTextOpen] = useState(false);
  const [manualText, setManualText] = useState("");
  const [language, setLanguage] = useState("en");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) handleFile(droppedFile);
  }, []);

  const handleFile = (f: File) => {
    setFile(f);
    setResult(null);
    if (f.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const resultUrl = e.target?.result as string;
        setPreview(resultUrl);
        // Extract base64 without the data URL prefix
        const base64Data = resultUrl.split(",")[1];
        setImageBase64(base64Data);
      };
      reader.readAsDataURL(f);
    } else {
      setPreview(null);
      setImageBase64(null);
      toast.error("Please upload an image file (JPEG, PNG). PDF is not fully supported yet.");
    }
  };

  const handleProcess = async () => {
    if (!imageBase64 || !file) {
      toast.error("No valid image to process");
      return;
    }
    
    setProcessing(true);
    try {
      const response = await fetch("/api/gemini/extract-survey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          imageBase64, 
          mimeType: file.type 
        }),
      });

      if (!response.ok) throw new Error("Failed to extract data");

      const resData = await response.json();
      if (resData.success) {
        setResult(resData.data);
        toast.success("Survey extracted successfully!");
      } else {
        throw new Error(resData.error);
      }
    } catch (err: any) {
      console.error(err);
      toast.error("Extraction failed: " + err.message);
    } finally {
      setProcessing(false);
    }
  };

  const handleSaveToDashboard = async () => {
    if (!result || !appUser) return;
    
    try {
      toast.loading("Saving need and survey...", { id: "save-need" });
      
      // 1. Upload the image to Firebase Storage
      let imageUrl = "";
      if (file) {
        imageUrl = await uploadSurveyImage(file);
      }

      // 2. Save the survey record
      await saveSurveyExtraction({
        ngoId: appUser.ngoId || "default-ngo",
        uploadedBy: appUser.id,
        imageUrl,
        extractedData: result,
        status: "done",
      });

      // 3. Create the need on the dashboard
      await addNeed({
        ngoId: appUser.ngoId || "default-ngo",
        reportedBy: appUser.id,
        title: `Survey: ${result.needType} need at ${result.location.split(',')[0]}`,
        type: result.needType as NeedType,
        description: result.description,
        location: {
          address: result.location,
          lat: 25.64, // Rough coord (should ideally use geocoding API)
          lng: 85.05,
          ward: "Unknown",
          city: "Unknown",
        },
        urgency: result.urgency as UrgencyLevel,
        affectedCount: result.affectedCount || 0,
        status: "open",
      });

      toast.success("Need successfully added to dashboard!", { id: "save-need" });
      
      // Reset form
      setFile(null);
      setPreview(null);
      setImageBase64(null);
      setResult(null);
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to save: " + err.message, { id: "save-need" });
    }
  };

  return (
    <ProtectedRoute requiredPermissions={["upload:survey"]}>

      <div className="flex">
        <Sidebar />
        <div className="flex-1 min-h-[calc(100vh-64px)] bg-gray-50/50">
          <div className="p-6 lg:p-8 max-w-7xl">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900">AI Survey Digitizer</h1>
              <p className="text-sm text-gray-500 mt-1">
                Upload paper surveys and let Gemini AI extract community needs
              </p>
            </div>

            {/* Two-column layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Left - Upload */}
              <div className="space-y-4">
                {/* Drop zone */}
                <div
                  onDrop={handleDrop}
                  onDragOver={(e) => e.preventDefault()}
                  onClick={() => fileInputRef.current?.click()}
                  className={`bg-white rounded-2xl border-2 border-dashed p-10 text-center cursor-pointer transition-all group ${
                    file
                      ? "border-seva-success/50 bg-green-50/30"
                      : "border-seva-primary/40 hover:border-seva-primary/70"
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                  />

                  {preview ? (
                    <div className="space-y-3">
                      <img
                        src={preview}
                        alt="Survey preview"
                        className="max-h-48 mx-auto rounded-lg shadow-md"
                      />
                      <p className="text-sm font-medium text-gray-700">{file?.name}</p>
                      <p className="text-xs text-gray-400">Click to change file</p>
                    </div>
                  ) : file ? (
                    <div className="space-y-3">
                      <FileText className="w-16 h-16 text-seva-success mx-auto" />
                      <p className="text-sm font-medium text-gray-700">{file.name}</p>
                      <p className="text-xs text-gray-400">Click to change file</p>
                    </div>
                  ) : (
                    <>
                      <div className="w-16 h-16 rounded-2xl bg-seva-primary-light flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                        <Upload className="w-8 h-8 text-seva-primary" />
                      </div>
                      <p className="text-base font-semibold text-gray-900 mb-1">
                        Drag & drop survey image here
                      </p>
                      <p className="text-sm text-gray-500 mb-4">
                        Accepts JPG, PNG
                      </p>
                      <div className="flex items-center justify-center gap-3">
                        <Button size="sm" variant="outline" className="pointer-events-none">
                          <Upload className="w-4 h-4 mr-1.5" />
                          Browse Files
                        </Button>
                      </div>
                    </>
                  )}
                </div>

                {/* Language + Process button */}
                <div className="flex items-center gap-3">
                  <Select value={language} onValueChange={(v) => v && setLanguage(v)}>
                    <SelectTrigger className="w-36 h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="hi">Hindi / हिंदी</SelectItem>
                      <SelectItem value="mixed">Mixed</SelectItem>
                    </SelectContent>
                  </Select>

                  <Button
                    onClick={handleProcess}
                    disabled={!file || processing || !imageBase64}
                    className="flex-1 bg-seva-purple hover:bg-seva-purple-dark text-white shadow-md h-10"
                  >
                    {processing ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Process with Gemini AI
                      </>
                    )}
                  </Button>
                </div>

                {/* Manual text input */}
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    Or paste survey text manually
                  </p>
                  <Textarea
                    value={manualText}
                    onChange={(e) => setManualText(e.target.value)}
                    placeholder="Paste survey text in Hindi or English..."
                    className="min-h-[100px] resize-none"
                  />
                </div>
              </div>

              {/* Right - Result */}
              <div className="bg-white rounded-2xl border border-gray-200/80 overflow-hidden">
                {processing ? (
                  <div className="flex flex-col items-center justify-center h-full min-h-[400px] animate-gemini-pulse">
                    <div className="w-16 h-16 rounded-2xl bg-seva-purple-light flex items-center justify-center mb-4">
                      <Sparkles className="w-8 h-8 text-seva-purple animate-spin-slow" />
                    </div>
                    <p className="text-lg font-semibold text-seva-purple">
                      Gemini is reading your survey...
                    </p>
                    <p className="text-sm text-gray-400 mt-1">
                      Extracting structured data with AI
                    </p>
                  </div>
                ) : result ? (
                  <div className="p-6">
                    {/* Confidence */}
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-semibold text-gray-900">
                        AI Extraction Result
                      </h3>
                      <Badge className={`${(result.confidence || 0) > 80 ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"} border-0`}>
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                        {result.confidence}% confidence
                      </Badge>
                    </div>

                    <div className="space-y-4">
                      {/* Type & Urgency */}
                      <div className="flex items-center gap-3">
                        <NeedTypeBadge type={result.needType as NeedType} />
                        <UrgencyBadge urgency={result.urgency as UrgencyLevel} />
                      </div>

                      {/* Details */}
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs text-gray-400 uppercase font-semibold mb-1">Location</p>
                          <p className="text-sm text-gray-800">{result.location}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 uppercase font-semibold mb-1">People Affected</p>
                          <p className="text-sm text-gray-800 font-semibold">{result.affectedCount} people</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 uppercase font-semibold mb-1">Description</p>
                          <p className="text-sm text-gray-700 leading-relaxed">{result.description}</p>
                        </div>
                      </div>

                      {/* Raw text */}
                      {result.rawText && (
                        <div>
                          <button
                            onClick={() => setRawTextOpen(!rawTextOpen)}
                            className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 transition-colors"
                          >
                            {rawTextOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                            Raw Extracted Text
                          </button>
                          {rawTextOpen && (
                            <div className="mt-2 p-3 bg-gray-50 rounded-lg text-xs text-gray-600 leading-relaxed">
                              {result.rawText}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex gap-3 pt-4 border-t border-gray-100">
                        <Button
                          onClick={handleSaveToDashboard}
                          className="flex-1 bg-seva-success hover:bg-green-700 text-white"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Add to Dashboard
                        </Button>
                        <Button variant="outline" className="flex-1">
                          <Edit className="w-4 h-4 mr-2" />
                          Edit Before Saving
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center px-6">
                    <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-4">
                      <FileText className="w-8 h-8 text-gray-300" />
                    </div>
                    <p className="text-base font-medium text-gray-500">
                      Upload a survey to see AI extraction
                    </p>
                    <p className="text-sm text-gray-400 mt-1">
                      Results will appear here
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Upload History */}
            <div className="bg-white rounded-2xl border border-gray-200/80 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900">Upload History</h2>
              </div>
              <div className="overflow-x-auto max-h-96">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50/50">
                      <TableHead className="text-xs font-semibold text-gray-500 uppercase">Date</TableHead>
                      <TableHead className="text-xs font-semibold text-gray-500 uppercase">Extracted Type</TableHead>
                      <TableHead className="text-xs font-semibold text-gray-500 uppercase">Location</TableHead>
                      <TableHead className="text-xs font-semibold text-gray-500 uppercase">Status</TableHead>
                      <TableHead className="text-xs font-semibold text-gray-500 uppercase">Confidence</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {surveys.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell className="text-sm text-gray-600">
                          {new Date(s.createdAt as string).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          {s.extractedData ? (
                            <NeedTypeBadge type={s.extractedData.needType as NeedType} />
                          ) : (
                            <span className="text-xs text-gray-400">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-sm text-gray-600 max-w-xs truncate">
                          {s.extractedData?.location || "—"}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`text-[11px] border-0 ${
                              s.status === "done"
                                ? "bg-green-50 text-green-700"
                                : s.status === "processing"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-red-50 text-red-700"
                            }`}
                          >
                            {s.status === "processing" && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
                            {s.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">
                          {s.extractedData?.confidence ? (
                            <span className="font-medium text-green-600">
                              {s.extractedData.confidence}%
                            </span>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                    {surveys.length === 0 && !loadingSurveys && (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-6 text-sm text-gray-400">
                          No upload history found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
