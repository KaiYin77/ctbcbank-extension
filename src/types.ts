export interface HouseInfo {
  city: string
  district: string
  address: string
}

export type MessageType = 'AUTO_FILL' | 'TAKE_SCREENSHOT' | 'SCREENSHOT_TAKEN'

export interface Message {
  type: MessageType
  data?: HouseInfo | string
}
