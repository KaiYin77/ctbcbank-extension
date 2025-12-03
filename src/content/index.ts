import type { Message, HouseInfo } from '@/types'

console.log('CTBC Mortgage Helper content script loaded')

// Function to trigger the form's onchange handler if it exists
function triggerOnChangeHandler(element: HTMLElement, eventType: string, value: string, formType: string = 'estimate') {
  // Trigger native events
  element.dispatchEvent(new Event(eventType, { bubbles: true }))

  // Try to call the page's updateFormBasic function if it exists
  try {
    if (typeof (window as any).updateFormBasic === 'function') {
      const fieldMap: Record<string, string> = {
        'selectEstimatedCity': 'city',
        'selectEstimatedDistrict': 'district',
        'EstimatedTextSearch': 'textSearch'
      }
      const fieldName = fieldMap[element.id]
      if (fieldName) {
        (window as any).updateFormBasic(fieldName, value, formType)
      }
    }
  } catch (e) {
    console.log('Could not call updateFormBasic:', e)
  }
}

// Function to find and fill form fields
function autoFillForm(houseInfo: HouseInfo) {
  try {
    // Fill city field (specific to CTBC form)
    const cityField = document.querySelector('#selectEstimatedCity') as HTMLSelectElement
    if (cityField) {
      const options = Array.from(cityField.options)
      const matchingOption = options.find((opt: HTMLOptionElement) =>
        opt.value === houseInfo.city || opt.text === houseInfo.city
      )
      if (matchingOption) {
        cityField.value = matchingOption.value
        triggerOnChangeHandler(cityField, 'change', matchingOption.value, 'estimate')
        console.log('City filled:', houseInfo.city)

        // Wait for district options to load
        setTimeout(() => {
          const districtField = document.querySelector('#selectEstimatedDistrict') as HTMLSelectElement
          if (districtField) {
            const districtOptions = Array.from(districtField.options)
            const matchingDistrict = districtOptions.find((opt: HTMLOptionElement) =>
              opt.value === houseInfo.district || opt.text === houseInfo.district
            )
            if (matchingDistrict) {
              districtField.value = matchingDistrict.value
              triggerOnChangeHandler(districtField, 'change', matchingDistrict.value, 'estimate')
              console.log('District filled:', houseInfo.district)

              // Fill address/community search field
              setTimeout(() => {
                const addressField = document.querySelector('#EstimatedTextSearch') as HTMLInputElement
                if (addressField) {
                  addressField.value = houseInfo.address
                  triggerOnChangeHandler(addressField, 'change', houseInfo.address, 'estimate')
                  console.log('Address filled:', houseInfo.address)

                  // Optional: auto-click the "帶入資訊" button
                  setTimeout(() => {
                    const submitButton = document.querySelector('button.ctbc-button.button-primary.withButton_button') as HTMLButtonElement
                    if (submitButton && submitButton.textContent?.includes('帶入資訊')) {
                      console.log('Auto-clicking "帶入資訊" button')
                      submitButton.click()
                    }
                  }, 300)
                }
              }, 300)
            }
          }
        }, 800)
      }
    }

    return true
  } catch (error) {
    console.error('Error auto-filling form:', error)
    return false
  }
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message: Message, _sender, sendResponse) => {
  console.log('Content script received message:', message)

  if (message.type === 'AUTO_FILL') {
    const houseInfo = message.data as HouseInfo
    const success = autoFillForm(houseInfo)
    sendResponse({ success })
    return true
  }

  return false
})
