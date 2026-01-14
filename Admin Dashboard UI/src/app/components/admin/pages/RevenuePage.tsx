import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../ui/card';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import { FileUpload } from '../FileUpload';
import { PPTSlideshowViewer } from '../PPTSlideshowViewer';
import { PowerBIEmbed } from '../PowerBIEmbed';
import { sharePriceService } from '@/app/services/apiService';
import { toast } from 'sonner';
import { Upload, Plus, Presentation, BarChart3, TrendingUp, DollarSign, RefreshCw } from 'lucide-react';

export function RevenuePage() {
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [pptFile, setPptFile] = useState<File | null>(null);
  const [manualRevenue, setManualRevenue] = useState('');
  const [lastMonth, setLastMonth] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  
  // Share price state
  const [sharePrice, setSharePrice] = useState<{ price: number; change: number; changePercent: number; timestamp: string } | null>(null);
  const [isLoadingSharePrice, setIsLoadingSharePrice] = useState(false);
  
  // Power BI view states
  const [showProportionsDashboard, setShowProportionsDashboard] = useState(false);
  const [showTrendsDashboard, setShowTrendsDashboard] = useState(false);

  // Load share price on mount and set up auto-refresh
  useEffect(() => {
    loadSharePrice();
    // Refresh share price every 30 seconds
    const interval = setInterval(loadSharePrice, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadSharePrice = async () => {
    setIsLoadingSharePrice(true);
    try {
      const data = await sharePriceService.getSharePrice();
      setSharePrice(data);
    } catch (error) {
      toast.error('Failed to load share price');
    } finally {
      setIsLoadingSharePrice(false);
    }
  };

  const handleExcelUpload = async () => {
    if (!excelFile) {
      toast.error('Please select a file');
      return;
    }

    setIsUploading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // POST /api/admin/revenue/upload
      toast.success('Revenue data uploaded successfully');
      setExcelFile(null);
    } catch (error) {
      toast.error('Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleManualEntry = async () => {
    if (!manualRevenue || !lastMonth) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsUploading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // POST /api/admin/revenue/manual
      toast.success('Revenue data saved successfully');
      setManualRevenue('');
      setLastMonth('');
    } catch (error) {
      toast.error('Save failed');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl text-white mb-2">Revenue Management</h1>
          <p className="text-gray-400">Upload revenue data via Excel, PPT, Power BI, or enter manually</p>
        </div>
        
        {/* Share Price Display */}
        {sharePrice && (
          <Card className="bg-white/10 border-white/20 min-w-[200px]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <DollarSign className="w-4 h-4 text-pink-500" />
                    <span className="text-xs text-gray-400">Corpay Share Price</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-white">${sharePrice.price.toFixed(2)}</span>
                    <span className={`text-sm font-semibold ${sharePrice.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {sharePrice.change >= 0 ? '+' : ''}{sharePrice.change.toFixed(2)} ({sharePrice.changePercent >= 0 ? '+' : ''}{sharePrice.changePercent.toFixed(2)}%)
                    </span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={loadSharePrice}
                  disabled={isLoadingSharePrice}
                  className="text-gray-400 hover:text-white"
                >
                  <RefreshCw className={`w-4 h-4 ${isLoadingSharePrice ? 'animate-spin' : ''}`} />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <Tabs defaultValue="proportions" className="w-full">
        <TabsList className="bg-white/10">
          <TabsTrigger value="ppt" className="data-[state=active]:bg-pink-600">
            <Presentation className="w-4 h-4 mr-2" />
            Upload PPT
          </TabsTrigger>
          <TabsTrigger value="proportions" className="data-[state=active]:bg-pink-600">
            <BarChart3 className="w-4 h-4 mr-2" />
            Revenue Proportions
          </TabsTrigger>
          <TabsTrigger value="trends" className="data-[state=active]:bg-pink-600">
            <TrendingUp className="w-4 h-4 mr-2" />
            Revenue Trends
          </TabsTrigger>
          <TabsTrigger value="manual" className="data-[state=active]:bg-pink-600">
            <Plus className="w-4 h-4 mr-2" />
            Manual Entry
          </TabsTrigger>
        </TabsList>

        <TabsContent value="ppt" className="mt-6">
          {pptFile ? (
            <PPTSlideshowViewer 
              file={pptFile} 
              onClose={() => setPptFile(null)}
            />
          ) : (
            <Card className="bg-white/10 border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Upload PowerPoint Presentation</CardTitle>
                <CardDescription className="text-gray-400">
                  Upload a PowerPoint file (PPTX) to view slides sequentially. Perfect for MBRs and presentations.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <FileUpload
                  selectedFile={pptFile}
                  onFileSelect={setPptFile}
                  onClear={() => setPptFile(null)}
                  label="Select PowerPoint File"
                  accept={{
                    'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
                    'application/vnd.ms-powerpoint': ['.ppt']
                  }}
                />

                <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                  <h4 className="text-white mb-2">Supported Formats:</h4>
                  <ul className="text-sm text-gray-400 space-y-1">
                    <li>• PowerPoint (.pptx) - Recommended</li>
                    <li>• PowerPoint 97-2003 (.ppt) - Limited support</li>
                  </ul>
                  <p className="text-sm text-gray-400 mt-2">
                    Once uploaded, you can navigate through slides using the controls or enable auto-play mode.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="proportions" className="mt-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl text-white mb-1">Revenue Proportions Dashboard</h2>
                <p className="text-gray-400 text-sm">View revenue breakdown by segment (Fleet, Corporate, Lodging)</p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowProportionsDashboard(!showProportionsDashboard)}
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20 hover:border-white/30"
                >
                  {showProportionsDashboard ? 'Hide Dashboard' : 'Show Power BI Dashboard'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowProportionsDashboard(false)}
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20 hover:border-white/30"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Excel Instead
                </Button>
              </div>
            </div>
            
            {showProportionsDashboard ? (
              <PowerBIEmbed
                title="Revenue Proportions"
                description="Revenue breakdown by segment (Fleet, Corporate, Lodging)"
                height="700px"
              />
            ) : (
              <Card className="bg-white/10 border-white/20">
                <CardHeader>
                  <CardTitle className="text-white">Upload Revenue Proportions Excel</CardTitle>
                  <CardDescription className="text-gray-400">
                    Upload an Excel file containing revenue proportions data, or use Power BI dashboard above
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FileUpload
                    selectedFile={excelFile}
                    onFileSelect={setExcelFile}
                    onClear={() => setExcelFile(null)}
                    label="Select Excel File"
                  />
                  <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                    <h4 className="text-white mb-2">Expected Format:</h4>
                    <ul className="text-sm text-gray-400 space-y-1">
                      <li>• Column A: Segment (Fleet, Corporate, Lodging)</li>
                      <li>• Column B: Revenue Amount</li>
                      <li>• Column C: Percentage of Total</li>
                    </ul>
                  </div>
                  <Button 
                    onClick={handleExcelUpload}
                    disabled={!excelFile || isUploading}
                    className="w-full bg-pink-600 hover:bg-pink-700"
                  >
                    {isUploading ? 'Uploading...' : 'Upload Proportions Data'}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="trends" className="mt-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl text-white mb-1">Revenue Trends Dashboard</h2>
                <p className="text-gray-400 text-sm">View revenue trends and monthly performance</p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowTrendsDashboard(!showTrendsDashboard)}
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20 hover:border-white/30"
                >
                  {showTrendsDashboard ? 'Hide Dashboard' : 'Show Power BI Dashboard'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowTrendsDashboard(false)}
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20 hover:border-white/30"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Excel Instead
                </Button>
              </div>
            </div>
            
            {showTrendsDashboard ? (
              <PowerBIEmbed
                title="Revenue Trends"
                description="Monthly revenue trends and performance metrics"
                height="700px"
              />
            ) : (
              <Card className="bg-white/10 border-white/20">
                <CardHeader>
                  <CardTitle className="text-white">Upload Revenue Trends Excel</CardTitle>
                  <CardDescription className="text-gray-400">
                    Upload an Excel file containing revenue trends by month, or use Power BI dashboard above
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FileUpload
                    selectedFile={excelFile}
                    onFileSelect={setExcelFile}
                    onClear={() => setExcelFile(null)}
                    label="Select Excel File"
                  />
                  <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                    <h4 className="text-white mb-2">Expected Format:</h4>
                    <ul className="text-sm text-gray-400 space-y-1">
                      <li>• Column A: Month</li>
                      <li>• Column B: Revenue Amount</li>
                      <li>• Column C: Growth Rate (%)</li>
                    </ul>
                  </div>
                  <Button 
                    onClick={handleExcelUpload}
                    disabled={!excelFile || isUploading}
                    className="w-full bg-pink-600 hover:bg-pink-700"
                  >
                    {isUploading ? 'Uploading...' : 'Upload Trends Data'}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="manual" className="mt-6">
          <Card className="bg-white/10 border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Manual Revenue Entry</CardTitle>
              <CardDescription className="text-gray-400">
                Enter revenue data manually for quick updates
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="revenue" className="text-white">Current Revenue ($)</Label>
                <Input
                  id="revenue"
                  type="number"
                  placeholder="976000000"
                  value={manualRevenue}
                  onChange={(e) => setManualRevenue(e.target.value)}
                  className="bg-white/10 border-white/20 text-white"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="lastMonth" className="text-white">% vs Last Month</Label>
                <Input
                  id="lastMonth"
                  type="number"
                  step="0.01"
                  placeholder="2.35"
                  value={lastMonth}
                  onChange={(e) => setLastMonth(e.target.value)}
                  className="bg-white/10 border-white/20 text-white"
                />
              </div>

              <Button 
                onClick={handleManualEntry}
                disabled={isUploading}
                className="w-full bg-pink-600 hover:bg-pink-700"
              >
                {isUploading ? 'Saving...' : 'Save Revenue Data'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
