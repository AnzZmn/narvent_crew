// Only what src/components/ui/QrCode.tsx uses. (@types/qrcode pulls in @types/node, which
// changes setTimeout's return type app-wide, so it's declared here instead.)
declare module "qrcode" {
  export type QRCodeErrorCorrectionLevel = "L" | "M" | "Q" | "H";
  export interface BitMatrix {
    size: number;
    get(row: number, col: number): number;
  }
  export interface QRCode {
    modules: BitMatrix;
    version: number;
  }
  export function create(
    text: string,
    options?: { errorCorrectionLevel?: QRCodeErrorCorrectionLevel },
  ): QRCode;
}
