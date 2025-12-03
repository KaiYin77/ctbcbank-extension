import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Home, Save, ExternalLink, FileText, Copy, Camera } from 'lucide-react'
import type { HouseInfo, Message } from '@/types'

export default function Popup() {
  const [houseInfo, setHouseInfo] = useState<HouseInfo>({
    city: '',
    district: '',
    address: ''
  })
  const [isSaving, setIsSaving] = useState(false)
  const [screenshotUrl, setScreenshotUrl] = useState<string>('')
  const [status, setStatus] = useState<string>('')
  const [currentStep, setCurrentStep] = useState<number>(0)

  useEffect(() => {
    chrome.storage.local.get(['houseInfo'], (result) => {
      if (result.houseInfo) {
        setHouseInfo(result.houseInfo)
        setCurrentStep(1)
      }
    })

    // Check if already on CTBC page
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.url?.includes('ctbcbank.com/content/dam/minisite/long/loan/ctbc-mortgage/estimated-map.html')) {
        setCurrentStep(2)
      }
    })
  }, [])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await chrome.storage.local.set({ houseInfo })
      setCurrentStep(1)
      setStatus('✓ 儲存成功')
      setTimeout(() => setStatus(''), 2000)
    } catch (error) {
      setStatus(`✗ 儲存失敗: ${error instanceof Error ? error.message : String(error)}`)
    } finally {
      setIsSaving(false)
    }
  }

  const handleGoToPage = async () => {
    try {
      const ctbcUrl = 'https://www.ctbcbank.com/content/dam/minisite/long/loan/ctbc-mortgage/estimated-map.html'
      let [tab] = await chrome.tabs.query({ active: true, currentWindow: true })

      if (!tab.id) {
        setStatus('✗ 無法取得當前分頁')
        return
      }

      setStatus('正在開啟估價頁面...')
      await chrome.tabs.update(tab.id, { url: ctbcUrl })

      // Wait for page to load
      await new Promise((resolve) => {
        const listener = (tabId: number, changeInfo: chrome.tabs.TabChangeInfo) => {
          if (tabId === tab.id && changeInfo.status === 'complete') {
            chrome.tabs.onUpdated.removeListener(listener)
            resolve(true)
          }
        }
        chrome.tabs.onUpdated.addListener(listener)
      })

      // Additional wait for page scripts to initialize
      await new Promise(resolve => setTimeout(resolve, 1500))

      setCurrentStep(2)
      setStatus('✓ 頁面已開啟，請點選"填入房屋資訊"')
      setTimeout(() => setStatus(''), 3000)
    } catch (error) {
      setStatus(`✗ 開啟頁面失敗: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  const handleAutoFill = async () => {
    try {
      let [tab] = await chrome.tabs.query({ active: true, currentWindow: true })

      if (!tab.id) {
        setStatus('✗ 無法取得當前分頁')
        return
      }

      if (!tab.url?.includes('ctbcbank.com/content/dam/minisite/long/loan/ctbc-mortgage/estimated-map.html')) {
        setStatus('✗ 請先開啟估價頁面')
        return
      }

      setStatus('正在填入資料...')

      const message: Message = {
        type: 'AUTO_FILL',
        data: houseInfo
      }

      await chrome.tabs.sendMessage(tab.id, message)
      setCurrentStep(3)
      setStatus('✓ 已自動填入表單，請等待估價完成後截圖')
      setTimeout(() => setStatus(''), 3000)
    } catch (error) {
      setStatus(`✗ 自動填入失敗: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  const handleScreenshot = async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })

      if (!tab.id) {
        setStatus('✗ 無法取得當前分頁')
        return
      }

      setStatus('正在截圖...')
      await new Promise(resolve => setTimeout(resolve, 500))

      const dataUrl = await chrome.tabs.captureVisibleTab({
        format: 'png'
      })

      setScreenshotUrl(dataUrl)
      setCurrentStep(4)
      setStatus('✓ 截圖完成，可複製到剪貼簿')
      setTimeout(() => setStatus(''), 2000)
    } catch (error) {
      setStatus(`✗ 截圖失敗: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  const handleCopyImage = async () => {
    if (!screenshotUrl) {
      setStatus('✗ 請先截圖')
      return
    }

    try {
      const response = await fetch(screenshotUrl)
      const blob = await response.blob()

      await navigator.clipboard.write([
        new ClipboardItem({
          [blob.type]: blob
        })
      ])

      setStatus('✓ 已複製到剪貼簿')
      setTimeout(() => setStatus(''), 2000)
    } catch (error) {
      setStatus(`✗ 複製失敗: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  return (
    <div className="w-[420px] p-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Home className="h-5 w-5" />
            中信房貸估價助手
          </CardTitle>
          <CardDescription>
            4步驟快速完成房屋估價
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Step 0: Save House Info */}
          <div className="space-y-3 pb-4 border-b">
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                currentStep >= 1 ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                {currentStep >= 1 ? '✓' : '0'}
              </div>
              <span className="font-semibold">儲存房屋資訊</span>
            </div>

            <div className="space-y-2 ml-8">
              <div className="space-y-2">
                <Label htmlFor="city">縣市</Label>
                <Input
                  id="city"
                  placeholder="例如：台北市"
                  value={houseInfo.city}
                  onChange={(e) => setHouseInfo({ ...houseInfo, city: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="district">區域</Label>
                <Input
                  id="district"
                  placeholder="例如：信義區"
                  value={houseInfo.district}
                  onChange={(e) => setHouseInfo({ ...houseInfo, district: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">地址</Label>
                <Input
                  id="address"
                  placeholder="例如：信義路五段7號"
                  value={houseInfo.address}
                  onChange={(e) => setHouseInfo({ ...houseInfo, address: e.target.value })}
                />
              </div>

              <Button
                onClick={handleSave}
                disabled={isSaving}
                className="w-full"
                variant="default"
              >
                <Save className="h-4 w-4 mr-2" />
                {isSaving ? '儲存中...' : '儲存'}
              </Button>
            </div>
          </div>

          {/* Step 1: Go to Page */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                currentStep >= 2 ? 'bg-green-500 text-white' : currentStep === 1 ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                {currentStep >= 2 ? '✓' : '1'}
              </div>
              <span className="font-semibold">開啟估價頁面</span>
            </div>
            <Button
              onClick={handleGoToPage}
              className="w-full"
              variant="secondary"
              disabled={currentStep < 1 || currentStep >= 2}
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              前往中信銀行估價頁
            </Button>
          </div>

          {/* Step 2: Fill Form */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                currentStep >= 3 ? 'bg-green-500 text-white' : currentStep === 2 ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                {currentStep >= 3 ? '✓' : '2'}
              </div>
              <span className="font-semibold">自動填入表單</span>
            </div>
            <Button
              onClick={handleAutoFill}
              className="w-full"
              variant="secondary"
              disabled={currentStep < 2 || currentStep >= 3}
            >
              <FileText className="h-4 w-4 mr-2" />
              填入房屋資訊
            </Button>
          </div>

          {/* Step 3: Screenshot */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                currentStep >= 4 ? 'bg-green-500 text-white' : currentStep === 3 ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                {currentStep >= 4 ? '✓' : '3'}
              </div>
              <span className="font-semibold">截圖估價結果</span>
            </div>
            <Button
              onClick={handleScreenshot}
              className="w-full"
              variant="outline"
              disabled={currentStep < 3}
            >
              <Camera className="h-4 w-4 mr-2" />
              立即截圖
            </Button>
          </div>

          {/* Step 4: Copy Image */}
          {screenshotUrl && (
            <div className="space-y-2 pt-2 border-t">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold bg-blue-500 text-white">
                  4
                </div>
                <span className="font-semibold">複製圖片</span>
              </div>

              <Button
                onClick={handleCopyImage}
                className="w-full"
                variant="outline"
              >
                <Copy className="h-4 w-4 mr-2" />
                複製到剪貼簿
              </Button>

              <div className="ml-8 mt-2 rounded-md overflow-hidden border">
                <img
                  src={screenshotUrl}
                  alt="Screenshot preview"
                  className="w-full h-auto"
                />
              </div>
            </div>
          )}

          {status && (
            <div className={`text-sm text-center p-2 rounded ${
              status.startsWith('✓') ? 'bg-green-100 text-green-800' :
              status.startsWith('正在') ? 'bg-blue-100 text-blue-800' :
              'bg-red-100 text-red-800'
            }`}>
              {status}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
