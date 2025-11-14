import { NextRequest, NextResponse } from "next/server"
import { put } from "@vercel/blob"
import PDFParser from "pdf2json"

export async function POST(request: NextRequest) {
  try {
    console.log("[RM] PDF extraction API called")
    
    const formData = await request.formData()
    const file = formData.get("file") as File
    
    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    console.log("[RM] Extracting text from PDF:", file.name, "size:", file.size)

    // Upload to blob storage temporarily
    const blob = await put(file.name, file, {
      access: "public",
      addRandomSuffix: true,
    })

    console.log("[RM] PDF uploaded to blob:", blob.url)

    // Fetch the PDF from blob
    const response = await fetch(blob.url)
    const arrayBuffer = await response.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Parse PDF
    const pdfParser = new (PDFParser as any)(null, 1)
    
    return new Promise<NextResponse>((resolve) => {
      let extractedText = ""

      pdfParser.on("pdfParser_dataError", (errData: any) => {
        console.error("[RM] PDF parse error:", errData.parserError)
        resolve(NextResponse.json({ error: "Failed to parse PDF" }, { status: 500 }))
      })

      pdfParser.on("pdfParser_dataReady", (pdfData: any) => {
        console.log("[RM] PDF data ready, extracting text...")
        
        if (pdfData && pdfData.Pages) {
          pdfData.Pages.forEach((page: any) => {
            if (page.Texts) {
              page.Texts.forEach((text: any) => {
                if (text.R && text.R[0] && text.R[0].T) {
                  extractedText += decodeURIComponent(text.R[0].T) + " "
                }
              })
            }
          })
        }

        console.log("[RM] Extracted text length:", extractedText.length)
        resolve(NextResponse.json({ text: extractedText.trim() }))
      })

      pdfParser.parseBuffer(buffer)
    })
  } catch (error) {
    console.error("[RM] PDF extraction error:", error)
    return NextResponse.json({ error: "Failed to extract PDF text" }, { status: 500 })
  }
}
