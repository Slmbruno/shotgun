// This file should be included in tsconfig.json to permit .svg imports
declare module "*.svg" {
  const content: React.FunctionComponent<React.SVGProps<SVGSVGElement>>
  export default content
}
