type ProductPhotography = {
  src: string;
  alt: string;
};

const unsplashPhoto = (photoId: string) =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1400&h=1050&q=88`;

const referencePhotos = {
  hoodie: {
    src: unsplashPhoto("photo-1556821840-3a63f95609a7"),
    alt: "Gray fleece hoodie photographed from the back",
  },
  tee: {
    src: unsplashPhoto("photo-1581655353564-df123a1eb820"),
    alt: "Plain white crewneck T-shirt on a studio hanger",
  },
  clothingRack: {
    src: unsplashPhoto("photo-1523381210434-271e8be1f52b"),
    alt: "Assorted shirts arranged on hangers",
  },
  joggers: {
    src: unsplashPhoto("photo-1566206091558-7f218b696731"),
    alt: "Casual jogger pants photographed outdoors",
  },
  football: {
    src: unsplashPhoto("photo-1517466787929-bc90951d0974"),
    alt: "Football player wearing a team jersey and shorts",
  },
  training: {
    src: unsplashPhoto("photo-1518611012118-696072aa579a"),
    alt: "Athlete wearing training apparel during a workout",
  },
  leatherJacket: {
    src: unsplashPhoto("photo-1551028719-00167b16eac5"),
    alt: "Black leather biker jacket with visible zippers and stitching",
  },
  boxingGloves: {
    src: unsplashPhoto("photo-1549719386-74dfcbf7dbed"),
    alt: "Pair of black leather boxing gloves",
  },
  leatherBag: {
    src: unsplashPhoto("photo-1622560480654-d96214fdc887"),
    alt: "Pink zippered backpack used as a leather-goods reference",
  },
} satisfies Record<string, ProductPhotography>;

const productPhotos: Record<string, ProductPhotography> = {
  hoodie: referencePhotos.hoodie,
  "zip-hoodie": referencePhotos.hoodie,
  tee: referencePhotos.tee,
  polo: referencePhotos.clothingRack,
  sweatshirt: referencePhotos.hoodie,
  "cargo-jogger": referencePhotos.joggers,
  "basketball-set": referencePhotos.football,
  "soccer-kit": referencePhotos.football,
  track: referencePhotos.joggers,
  compression: referencePhotos.training,
  "hockey-jersey": referencePhotos.football,
  "biker-jacket": referencePhotos.leatherJacket,
  "varsity-jacket": referencePhotos.leatherJacket,
  "racing-suit": referencePhotos.leatherJacket,
  "boxing-gloves": referencePhotos.boxingGloves,
  duffel: referencePhotos.leatherBag,
  football: referencePhotos.football,
};

export function getProductPhotography(garmentId: string): ProductPhotography {
  const photo = productPhotos[garmentId];
  if (!photo) {
    throw new Error(`Missing product reference photography for "${garmentId}".`);
  }
  return photo;
}

export function getProductPhotographyCount() {
  return new Set(Object.values(productPhotos).map((photo) => photo.src)).size;
}
