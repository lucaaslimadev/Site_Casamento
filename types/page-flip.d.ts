declare module "page-flip" {
  type PageFlipEvent = {
    data: unknown;
  };

  export class PageFlip {
    constructor(element: HTMLElement, settings: Record<string, unknown>);
    on(event: string, callback: (event: PageFlipEvent) => void): void;
    loadFromImages(images: string[]): void;
    flipNext(corner?: string): void;
    flipPrev(corner?: string): void;
    update(): void;
    destroy(): void;
  }
}
