import type { ReactNode } from "react";
import type { GarmentView } from "@/lib/garment-views";

type MockupProps = {
  productId: string;
  view: GarmentView;
  primary: string;
  trim: string;
  sleeveColor: string;
  cuffColor: string;
  panelColor: string;
  stripeColor: string;
  stripeWidth: number;
  addPanels: boolean;
  addStripes: boolean;
  addLogo: boolean;
  addBackPrint: boolean;
  brand: string;
  logoDataUrl: string | null;
  logoSize: number;
  logoPositionX: number;
  logoPositionY: number;
  logoRotation: number;
  logoSurface: GarmentView;
  backName: string;
  backNumber: string;
  activeZone: string;
  id: string;
};

const OUTLINE = "#263449";
const WIDTH = 560;
const HEIGHT = 620;
const longSleeved = new Set([
  "hoodie",
  "zip-hoodie",
  "sweatshirt",
  "track",
  "varsity-jacket",
  "biker-jacket",
  "racing-suit",
]);
const sleeved = new Set([
  ...longSleeved,
  "football",
  "soccer-kit",
  "compression",
  "hockey-jersey",
  "polo",
  "tee",
]);
const accessory = new Set(["boxing-gloves", "duffel"]);
const pantsOnly = new Set(["cargo-jogger"]);

function isSide(view: GarmentView) {
  return view === "Left Side" || view === "Right Side";
}

function productClipPath(
  productId: string,
  view: GarmentView,
  sleevePath: string,
  sidePath: string,
) {
  if (view === "Left Sleeve" || view === "Right Sleeve") {
    return (
      <path
        d={sleevePath}
        transform={view === "Right Sleeve" ? `translate(${WIDTH} 0) scale(-1 1)` : undefined}
      />
    );
  }
  if (isSide(view)) return <path d={sidePath} />;
  switch (productId) {
    case "cargo-jogger":
      return (
        <path d="M194 158 Q280 174 366 158 L365 224 L350 452 Q345 474 320 477 L288 478 L280 247 L272 478 L240 477 Q215 474 210 452 L195 224Z" />
      );
    case "basketball-set":
      return (
        <>
          <path d="M224 142 L190 155 L180 179 L215 201 L220 299 L340 299 L345 201 L380 179 L370 155 L336 142 L319 165 L280 183 L241 165Z" />
          <path d="M220 323 L340 323 L359 456 L333 474 L286 466 L280 365 L274 466 L227 474 L201 456Z" />
        </>
      );
    case "soccer-kit":
      return (
        <>
          <path d="M230 146 L194 158 Q178 164 167 181 L124 237 L153 267 L199 220 L204 312 L356 312 L361 220 L407 267 L436 237 L393 181 Q382 164 366 158 L330 146 Q280 167 230 146Z" />
          <path d="M205 329 L355 329 L350 452 Q345 474 320 477 L288 478 L280 365 L272 478 L240 477 Q215 474 210 452Z" />
        </>
      );
    case "track":
      return (
        <>
          <path d="M230 146 L194 158 Q178 164 167 181 L124 237 L153 267 L199 220 L204 454 Q205 480 229 484 L331 484 Q355 480 356 454 L361 220 L407 267 L436 237 L393 181 Q382 164 366 158 L330 146 Q280 167 230 146Z" />
          <path d="M210 503 Q280 515 350 503 L346 532 L333 601 L296 604 L280 535 L264 604 L227 601 L214 532Z" />
        </>
      );
    case "boxing-gloves":
      return (
        <path d="M220 380 Q196 358 195 320 Q180 276 197 221 Q207 186 240 173 Q271 159 299 177 Q319 155 344 171 Q372 189 363 227 Q389 244 375 280 L360 357 Q355 382 337 391Z" />
      );
    case "duffel":
      return (
        <path d="M150 274 Q150 243 185 238 L375 238 Q410 243 410 274 L410 416 Q410 451 375 456 L185 456 Q150 451 150 416Z" />
      );
    case "racing-suit":
      return (
        <path d="M235 125 L280 115 L325 125 L355 150 L394 198 L423 278 L390 293 L362 232 L351 456 Q348 483 327 489 L298 491 L280 274 L262 491 L233 489 Q212 483 209 456 L198 232 L170 293 L137 278 L166 198 L205 150Z" />
      );
    case "hoodie":
    case "zip-hoodie":
      return (
        <path d="M228 153 L180 173 L123 241 L152 268 L202 222 L207 457 Q208 480 231 484 L329 484 Q352 480 353 457 L358 222 L408 268 L437 241 L380 173 L332 153 Q280 177 228 153Z" />
      );
    default:
      return (
        <path d="M230 146 L194 158 Q178 164 167 181 L124 237 L153 267 L199 220 L204 454 Q205 480 229 484 L331 484 Q355 480 356 454 L361 220 L407 267 L436 237 L393 181 Q382 164 366 158 L330 146 Q280 167 230 146Z" />
      );
  }
}

function productShape(productId: string, view: GarmentView, color: string, trim: string) {
  const selectedProduct = productId;
  const back = view === "Back";
  switch (selectedProduct) {
    case "hoodie":
      return (
        <g>
          <path
            d="M228 153 L180 173 L123 241 L152 268 L202 222 L207 457 Q208 480 231 484 L329 484 Q352 480 353 457 L358 222 L408 268 L437 241 L380 173 L332 153 Q280 177 228 153Z"
            fill={color}
          />
          <path
            d={
              back
                ? "M230 151 Q222 97 280 92 Q338 97 330 151 L312 175 Q280 165 248 175Z"
                : "M230 151 Q220 103 280 92 Q340 103 330 151 L312 174 L280 205 L248 174Z"
            }
            fill={back ? color : trim}
          />
          {!back && <path d="M267 143 L274 186 M293 143 L286 186" />}
          {!back && <path d="M232 354 Q280 343 328 354 L337 410 Q280 423 223 410Z" fill={color} />}
          {back && <path d="M246 158 Q280 173 314 158" />}
          <path d="M208 451 Q280 461 352 451 L351 482 Q280 492 209 482Z" fill={color} />
        </g>
      );
    case "zip-hoodie":
      return (
        <g>
          <path
            d="M228 153 L180 173 L123 241 L152 268 L202 222 L207 457 Q208 480 231 484 L329 484 Q352 480 353 457 L358 222 L408 268 L437 241 L380 173 L332 153 Q280 177 228 153Z"
            fill={color}
          />
          <path
            d="M230 151 Q220 103 280 92 Q340 103 330 151 L312 174 L280 205 L248 174Z"
            fill={trim}
          />
          <path d="M280 179 L280 464 M274 181 L274 460 M286 181 L286 460" />
          <path
            d="M210 326 Q244 316 271 326 L269 412 Q240 418 214 409Z M290 326 Q316 316 350 326 L346 409 Q320 418 291 412Z"
            fill={color}
          />
          <path d="M208 451 Q280 461 352 451 L351 482 Q280 492 209 482Z" fill={color} />
        </g>
      );
    case "tee":
    case "polo":
    case "football":
    case "soccer-kit":
    case "compression":
    case "hockey-jersey":
      return (
        <g>
          <path
            d={
              productId === "soccer-kit"
                ? "M230 146 L194 158 Q178 164 167 181 L124 237 L153 267 L199 220 L204 312 L356 312 L361 220 L407 267 L436 237 L393 181 Q382 164 366 158 L330 146 Q280 167 230 146Z"
                : "M230 146 L194 158 Q178 164 167 181 L124 237 L153 267 L199 220 L204 454 Q205 480 229 484 L331 484 Q355 480 356 454 L361 220 L407 267 L436 237 L393 181 Q382 164 366 158 L330 146 Q280 167 230 146Z"
            }
            fill={color}
          />
          {productId === "polo" ? (
            <g fill={trim}>
              <path d="M244 145 L280 170 L316 145 L303 184 L280 194 L257 184Z" />
              <path d="M272 183 L288 183 L288 231 L272 231Z" />
            </g>
          ) : productId === "football" || productId === "hockey-jersey" ? (
            <path d="M244 145 L280 177 L316 145 L306 181 L280 198 L254 181Z" fill={trim} />
          ) : productId === "soccer-kit" ? (
            <path
              d={back ? "M239 145 Q280 159 321 145" : "M243 145 Q254 166 280 167 Q306 166 317 145"}
              fill="none"
              stroke={color === trim ? OUTLINE : trim}
              strokeWidth="8"
            />
          ) : productId === "compression" ? (
            <path
              d="M193 174 Q235 200 280 199 Q325 200 367 174 M213 213 Q240 226 255 231 M347 213 Q320 226 305 231"
              fill="none"
            />
          ) : (
            <path
              d={back ? "M237 145 Q280 157 323 145" : "M239 145 Q250 166 280 166 Q310 166 321 145"}
              fill="none"
              stroke={OUTLINE}
              strokeWidth="7"
            />
          )}
          {productId === "hockey-jersey" && (
            <path
              d="M133 226 L161 244 M427 226 L399 244"
              stroke={color === trim ? OUTLINE : trim}
              strokeWidth="13"
            />
          )}
          {productId === "football" && (
            <path d="M200 205 L223 223 M360 223 L383 205" stroke={trim} strokeWidth="8" />
          )}
          {productId === "soccer-kit" && (
            <path
              d="M205 329 L355 329 L350 452 Q345 474 320 477 L288 478 L280 365 L272 478 L240 477 Q215 474 210 452Z"
              fill={color}
            />
          )}
        </g>
      );
    case "sweatshirt":
      return (
        <g>
          <path
            d="M230 146 L194 158 Q178 164 167 181 L124 237 L153 267 L199 220 L204 454 Q205 480 229 484 L331 484 Q355 480 356 454 L361 220 L407 267 L436 237 L393 181 Q382 164 366 158 L330 146 Q280 167 230 146Z"
            fill={color}
          />
          <path
            d={back ? "M237 145 Q280 160 323 145" : "M237 145 Q251 164 280 164 Q309 164 323 145"}
            fill="none"
            stroke={OUTLINE}
            strokeWidth="10"
          />
          <path d="M204 451 Q280 460 356 451 L355 482 Q280 492 205 482Z" fill={color} />
        </g>
      );
    case "cargo-jogger":
      return (
        <g>
          <path
            d="M194 158 Q280 174 366 158 L365 224 L350 452 Q345 474 320 477 L288 478 L280 247 L272 478 L240 477 Q215 474 210 452 L195 224Z"
            fill={color}
          />
          <path d="M194 158 Q280 174 366 158 L365 203 Q280 218 195 203Z" fill={color} />
          <path
            d="M199 263 L246 270 L241 333 L196 327Z M361 263 L314 270 L319 333 L364 327Z"
            fill={color}
          />
          <path
            d="M261 185 L280 193 L299 185 M280 193 L280 210 M219 450 Q240 459 272 453 L271 479 L238 482 Q219 479 219 450Z M288 453 Q320 459 341 450 Q341 479 322 482 L289 479Z"
            fill={color}
          />
          {!back && <path d="M280 210 L280 449" />}
        </g>
      );
    case "track":
    case "varsity-jacket":
    case "biker-jacket":
      return (
        <g>
          <path
            d="M230 146 L194 158 Q178 164 167 181 L124 237 L153 267 L199 220 L204 454 Q205 480 229 484 L331 484 Q355 480 356 454 L361 220 L407 267 L436 237 L393 181 Q382 164 366 158 L330 146 Q280 167 230 146Z"
            fill={color}
          />
          {productId === "biker-jacket" ? (
            <g>
              <path
                d="M229 146 L255 184 L300 205 L345 146 L330 146 Q280 168 230 146Z"
                fill={trim}
              />
              <path
                d="M330 146 L255 184 L315 465 M229 146 L255 184 L238 202 M255 184 L320 178"
                fill="none"
              />
              <path d="M278 265 L345 246 M222 345 L264 355 M363 345 L330 355 M206 425 L195 449 M354 425 L365 449" />
            </g>
          ) : (
            <g>
              <path
                d={
                  back
                    ? "M236 145 Q280 159 324 145"
                    : productId === "track"
                      ? "M250 143 L310 143 L304 183 L280 192 L256 183Z"
                      : "M245 143 L280 170 L315 143 L302 181 L280 190 L258 181Z"
                }
                fill={trim}
              />
              {productId === "varsity-jacket" && (
                <path
                  d="M124 237 L153 267 L199 220 L204 454 L229 484 L231 190Z M436 237 L407 267 L361 220 L356 454 L331 484 L329 190Z"
                  fill={trim}
                />
              )}
              {!back && <path d="M280 183 L280 464 M272 186 L272 461" />}
              {productId === "track" && <path d="M221 338 L257 345 M339 345 L375 338" />}
            </g>
          )}
          <path d="M204 451 Q280 460 356 451 L355 482 Q280 492 205 482Z" fill={color} />
          {productId === "track" && (
            <g>
              <path
                d="M210 503 Q280 515 350 503 L346 532 L333 601 L296 604 L280 535 L264 604 L227 601 L214 532Z"
                fill={color}
              />
              <path d="M210 503 Q280 515 350 503 M280 535 L280 590" fill="none" />
            </g>
          )}
        </g>
      );
    case "racing-suit":
      return (
        <g>
          <path
            d="M235 125 L280 115 L325 125 L355 150 L394 198 L423 278 L390 293 L362 232 L351 456 Q348 483 327 489 L298 491 L280 274 L262 491 L233 489 Q212 483 209 456 L198 232 L170 293 L137 278 L166 198 L205 150Z"
            fill={color}
          />
          <path d="M245 129 L280 145 L315 129 L308 168 L280 185 L252 168Z" fill={trim} />
          <path d="M280 185 L280 461 M206 160 Q223 185 247 194 L224 229 M354 160 Q337 185 313 194 L336 229" />
          <path
            d="M217 372 L265 382 L258 433 L214 425Z M343 372 L295 382 L302 433 L346 425Z"
            fill="#1F2937"
          />
          <path d="M242 140 Q280 154 318 140" stroke={trim} strokeWidth="6" />
        </g>
      );
    case "basketball-set":
      return (
        <g>
          <path
            d="M224 142 L190 155 L180 179 L215 201 L220 299 L340 299 L345 201 L380 179 L370 155 L336 142 L319 165 L280 183 L241 165Z"
            fill={color}
          />
          <path d="M252 145 L280 177 L308 145 L300 183 L280 194 L260 183Z" fill={trim} />
          <path
            d="M220 323 L340 323 L359 456 L333 474 L286 466 L280 365 L274 466 L227 474 L201 456Z"
            fill={color}
          />
          <path
            d="M220 323 L340 323 M280 365 L280 459 M208 432 L263 442 M297 442 L352 432"
            fill="none"
            stroke={trim}
            strokeWidth="6"
          />
          <path d="M230 145 L230 299 M330 145 L330 299" stroke={trim} strokeWidth="5" />
        </g>
      );
    case "boxing-gloves":
      return (
        <g>
          <path
            d="M212 384 L347 384 L354 459 Q353 478 334 481 L225 481 Q206 478 205 459Z"
            fill={color}
          />
          {view === "Back" ? (
            <path
              d="M221 377 Q196 358 195 320 Q180 276 197 221 Q207 186 240 173 Q271 159 299 177 Q319 155 344 171 Q372 189 363 227 Q389 244 375 280 L360 357 Q355 382 337 391Z"
              fill={color}
            />
          ) : (
            <path
              d="M220 380 Q196 358 195 320 Q180 276 197 221 Q207 186 240 173 Q271 159 299 177 Q319 155 344 171 Q372 189 363 227 Q389 244 375 280 L360 357 Q355 382 337 391Z"
              fill={color}
            />
          )}
          <path d="M208 411 L350 411 L352 454 L207 454Z" fill={trim} />
          <path d="M211 422 L350 422 M211 432 L351 432 M211 442 L351 442" />
          <path d="M245 256 Q280 224 326 254" fill="none" />
        </g>
      );
    case "duffel":
      return (
        <g>
          <path
            d="M150 274 Q150 243 185 238 L375 238 Q410 243 410 274 L410 416 Q410 451 375 456 L185 456 Q150 451 150 416Z"
            fill={color}
          />
          <path d="M150 292 Q280 309 410 292 M150 414 Q280 431 410 414 M175 246 L175 448 M385 246 L385 448" />
          <path
            d="M209 240 Q212 183 245 183 L260 183 M351 240 Q348 183 315 183 L300 183"
            fill="none"
            strokeWidth="13"
          />
          {view === "Back" ? (
            <path d="M195 318 L365 318 L365 382 L195 382Z" fill={color} />
          ) : (
            <path d="M213 321 L347 321 L347 379 L213 379Z" fill="#0B1120" />
          )}
          <path d="M132 278 L150 278 M410 278 L428 278 M150 269 L137 278 L150 287 M410 269 L423 278 L410 287" />
        </g>
      );
    default:
      return (
        <path
          d="M230 146 L194 158 L124 237 L153 267 L199 220 L204 454 Q205 480 229 484 L331 484 Q355 480 356 454 L361 220 L407 267 L436 237 L366 158 L330 146Z"
          fill={color}
        />
      );
  }
}

export function GarmentProductSvg(props: MockupProps) {
  const {
    productId,
    view,
    primary,
    trim,
    sleeveColor,
    cuffColor,
    panelColor,
    stripeColor,
    stripeWidth,
    addPanels,
    addStripes,
    addLogo,
    addBackPrint,
    brand,
    logoDataUrl,
    logoSize,
    logoPositionX,
    logoPositionY,
    logoRotation,
    logoSurface,
    backName,
    backNumber,
    activeZone,
    id,
  } = props;
  const sleeveView = view === "Left Sleeve" || view === "Right Sleeve";
  const sideView = isSide(view);
  const isAccessory = accessory.has(productId);
  const isPant = pantsOnly.has(productId);
  const hasSleeves = sleeved.has(productId);
  const longSleeve = longSleeved.has(productId);
  let sidePath: string;
  switch (productId) {
    case "duffel":
      sidePath = "M252 245 Q280 224 308 245 L345 285 L345 407 Q280 455 215 407 L215 285Z";
      break;
    case "boxing-gloves":
      sidePath =
        "M241 385 L330 385 L344 454 Q340 477 322 480 L236 480 Q219 476 218 458Z M242 376 Q220 350 222 314 Q216 276 240 227 Q256 194 289 188 Q318 190 326 218 Q345 246 329 285 L307 370Z";
      break;
    case "cargo-jogger":
      sidePath =
        "M249 165 L310 170 L307 463 L278 474 L264 470 L257 224 L253 470 L224 474 L215 463 L210 170Z";
      break;
    default:
      sidePath =
        "M237 150 Q268 136 302 149 L348 172 L381 232 L352 250 L325 209 L324 451 Q322 480 298 484 L253 484 Q230 480 230 451 L232 256 L203 237 L218 180Z";
  }
  const sleevePath = longSleeve
    ? "M232 132 Q280 91 328 132 L354 175 L326 208 L306 418 Q304 432 292 436 L268 436 Q256 432 254 418 L234 208 L206 175Z"
    : "M230 132 Q280 101 330 132 L375 248 L340 275 L309 215 L300 313 Q280 322 260 313 L251 215 L220 275 L185 248Z";
  const clip = `${id}-active-product`;
  const transformed = view === "Right Sleeve" || view === "Left Side";
  const logoX = WIDTH / 2 + logoPositionX * 130;
  const logoY = 300 - logoPositionY * 190;
  const activeLogo = addLogo && logoSurface === view;
  const productColor = sleeveView ? sleeveColor : primary;
  let shape: ReactNode;
  if (sleeveView) {
    shape = hasSleeves ? (
      <g transform={view === "Right Sleeve" ? `translate(${WIDTH} 0) scale(-1 1)` : undefined}>
        <path d={sleevePath} fill={sleeveColor} />
        {longSleeve && (
          <path d="M254 410 Q280 418 306 410 L302 438 Q280 445 258 438Z" fill={cuffColor} />
        )}
        <path d="M233 128 Q280 87 327 128 M254 202 L258 410 M306 202 L302 410" fill="none" />
      </g>
    ) : (
      productShape(productId, "Front", primary, trim)
    );
  } else if (sideView) {
    shape = <path d={sidePath} fill={productColor} />;
  } else {
    shape = productShape(productId, view, primary, trim);
  }

  return (
    <>
      <defs>
        <clipPath id={clip} clipPathUnits="userSpaceOnUse">
          {productClipPath(productId, view, sleevePath, sidePath)}
        </clipPath>
      </defs>
      <rect width={WIDTH} height={HEIGHT} fill="#F8FAFC" />
      <g
        fill="none"
        stroke={activeZone === "Body" ? "#FF6B00" : OUTLINE}
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        transform={transformed && !sleeveView ? `translate(${WIDTH} 0) scale(-1 1)` : undefined}
      >
        {shape}
      </g>
      {longSleeve && !sleeveView && !sideView && !isAccessory && !isPant && (
        <g fill={cuffColor} stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round">
          <path d="M151 421 Q171 426 195 420 L192 444 Q171 449 153 444Z" />
          <path d="M409 421 Q389 426 365 420 L368 444 Q389 449 407 444Z" />
        </g>
      )}
      {!sleeveView && !sideView && !isAccessory && !isPant && (
        <g
          fill="none"
          stroke="#64748B"
          strokeWidth="1.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          {productId === "hoodie" || productId === "zip-hoodie" ? (
            <path
              d={
                view === "Back"
                  ? "M230 151 Q222 97 280 92 Q338 97 330 151"
                  : "M230 151 Q220 103 280 92 Q340 103 330 151"
              }
            />
          ) : null}
          {productId === "hoodie" && view === "Front" ? (
            <path d="M232 354 Q280 343 328 354 L337 410 Q280 423 223 410Z" />
          ) : null}
          {productId === "zip-hoodie" && view === "Front" ? (
            <path d="M280 179 L280 464 M210 326 Q244 316 271 326 L269 412 Q240 418 214 409Z M290 326 Q316 316 350 326 L346 409 Q320 418 291 412Z" />
          ) : null}
          {productId === "polo" && view === "Front" ? (
            <path d="M272 183 L288 183 L288 231 M276 199 L284 199 M276 213 L284 213" />
          ) : null}
          {productId === "biker-jacket" && view === "Front" ? (
            <path d="M330 146 L255 184 L315 465 M278 265 L345 246 M222 345 L264 355 M363 345 L330 355 M206 425 L195 449 M354 425 L365 449" />
          ) : null}
          {productId === "track" && view === "Front" ? (
            <path d="M280 183 L280 464 M221 338 L257 345 M339 345 L375 338" />
          ) : null}
          {productId === "duffel" ? (
            <path d="M150 292 Q280 309 410 292 M150 414 Q280 431 410 414 M175 246 L175 448 M385 246 L385 448" />
          ) : null}
          {productId === "cargo-jogger" ? (
            <path d="M199 263 L246 270 L241 333 L196 327 M361 263 L314 270 L319 333 L364 327" />
          ) : null}
          {longSleeve && (productId === "sweatshirt" || productId === "varsity-jacket") ? (
            <path d="M204 451 Q280 460 356 451" />
          ) : null}
        </g>
      )}
      {addPanels && (
        <g clipPath={`url(#${clip})`} fill={panelColor} opacity=".92">
          {productId === "varsity-jacket" ? (
            <path d="M124 237 L153 267 L199 220 L204 454 L229 484 L231 190Z M436 237 L407 267 L361 220 L356 454 L331 484 L329 190Z" />
          ) : (
            <path d="M190 220 L218 214 L218 463 L195 460Z M370 220 L342 214 L342 463 L365 460Z" />
          )}
        </g>
      )}
      {addStripes && (
        <g
          clipPath={`url(#${clip})`}
          fill="none"
          stroke={stripeColor}
          strokeWidth={stripeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {productId === "hockey-jersey" ? <path d="M133 226 L161 244 M427 226 L399 244" /> : null}
          {productId === "duffel" ? <path d="M160 300 L400 300 M160 306 L400 306" /> : null}
          {productId !== "hockey-jersey" && productId !== "duffel" ? (
            <path
              d={
                sleeveView
                  ? "M247 150 Q280 124 313 150"
                  : "M146 215 Q183 180 224 192 L280 205 L336 192 Q377 180 414 215"
              }
            />
          ) : null}
        </g>
      )}
      {sideView && (
        <text x="280" y="350" textAnchor="middle" fill="#526176" fontSize="11" fontWeight="700">
          SIDE LOGO PANEL
        </text>
      )}
      {view === "Back" && addBackPrint && !isAccessory && (
        <g textAnchor="middle" fill="white" fontWeight="700">
          <text x="280" y="252" fontSize="18">
            {backName.slice(0, 16).toUpperCase()}
          </text>
          <text x="280" y="365" fontSize="96">
            {backNumber.slice(0, 3)}
          </text>
        </g>
      )}
      {activeLogo && (
        <g
          clipPath={`url(#${clip})`}
          transform={`translate(${logoX} ${logoY}) rotate(${logoRotation})`}
          pointerEvents="none"
        >
          {logoDataUrl ? (
            <image
              href={logoDataUrl}
              x={-logoSize / 2}
              y={-logoSize / 2}
              width={logoSize}
              height={logoSize}
              preserveAspectRatio="xMidYMid meet"
            />
          ) : (
            <text
              textAnchor="middle"
              dominantBaseline="central"
              fill="#fff"
              fontSize={Math.max(logoSize / 3, 8)}
              fontWeight="700"
            >
              {brand.slice(0, 16).toUpperCase()}
            </text>
          )}
        </g>
      )}
    </>
  );
}
