export type Track = {
  title: string;
  by: string;
  art: string;
  /** Apple's official 30-second preview, when there is one. */
  preview?: string;
  link: string;
  service: string;
};

const APPLE = "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview";

export const tracks: Track[] = [
  {
    title: "Giorgio by Moroder",
    by: "Daft Punk, Random Access Memories",
    art: "/images/daft_punk.jpg",
    preview: `${APPLE}221/v4/df/06/62/df066260-84b2-afd6-8ac2-42ce1db00900/mzaf_7704112998481229652.plus.aac.p.m4a`,
    link: "https://music.apple.com/us/album/giorgio-by-moroder/617154241?i=617154360",
    service: "Apple Music",
  },
  {
    title: "Nightbird",
    by: "Stevie Nicks, The Wild Heart",
    art: "/images/stevie_nicks.jpg",
    preview: `${APPLE}126/v4/3e/d4/97/3ed49737-35ab-f00c-7245-05b2497c6cf7/mzaf_2204328484779107084.plus.aac.p.m4a`,
    link: "https://music.apple.com/us/album/nightbird-remastered/1163931485?i=1163931694",
    service: "Apple Music",
  },
  {
    title: "Pyramids",
    by: "Frank Ocean, Channel Orange",
    art: "/images/frank_ocean.jpg",
    preview: `${APPLE}221/v4/74/00/fe/7400feb7-19bb-783b-5618-c40253d6460a/mzaf_55341355079328601.plus.aac.p.m4a`,
    link: "https://music.apple.com/us/album/pyramids/1440765580?i=1440766589",
    service: "Apple Music",
  },
];

export const books = [
  { title: "1984", author: "George Orwell", cover: "/images/1984.jpg" },
  { title: "The Underground Railroad", author: "Colson Whitehead", cover: "/images/underground-railroad.jpg" },
  { title: "Never Let Me Go", author: "Kazuo Ishiguro", cover: "/images/never-let-me-go.jpg" },
];
