"use client";

import { ComponentProps, ComponentRef, useEffect, useRef } from "react";

import { Feature, Map as OpenLayersMap, View } from "ol";
import Point from "ol/geom/Point";
import TileLayer from "ol/layer/Tile";
import VectorLayer from "ol/layer/Vector";
import "ol/ol.css";
import { fromLonLat } from "ol/proj";
import { XYZ } from "ol/source";
import VectorSource from "ol/source/Vector";
import { Circle as CircleStyle, Fill, Stroke, Style, Text } from "ol/style";

import cn from "@cdp/ui/cn";

const coordinatesStyle = new Style({
  image: new CircleStyle({
    radius: 12,
    fill: new Fill({ color: "#ad46ff48" }),
    stroke: new Stroke({ color: "#ad46ff", width: 4 }),
  }),
});

const selectedCoordinatesStyle = new Style({
  image: new CircleStyle({
    radius: 14,
    fill: new Fill({ color: "#f6339a48" }),
    stroke: new Stroke({ color: "#f6339a", width: 4 }),
  }),
});

const emptyCoordinatesStyle = new Style({
  image: new CircleStyle({
    radius: 8,
    fill: new Fill({ color: "#d8b4fe48" }),
    stroke: new Stroke({ color: "#d8b4fe", width: 2 }),
  }),
});

const buildCountStyle = (base: Style, count: number) =>
  new Style({
    image: base.getImage() ?? undefined,
    text: new Text({
      text: String(count),
      font: "bold 12px sans-serif",
      fill: new Fill({ color: "#ffffff" }),
    }),
  });

const pickStyle = (count: number | undefined, isSelected: boolean) => {
  if (count === 0 && !isSelected) return emptyCoordinatesStyle;
  const base = isSelected ? selectedCoordinatesStyle : coordinatesStyle;
  return count ? buildCountStyle(base, count) : base;
};

const TILE_URLS = {
  toner: "https://tiles.stadiamaps.com/tiles/stamen_toner/{z}/{x}/{y}@2x.png",
  tonerLite:
    "https://tiles.stadiamaps.com/tiles/stamen_toner_lite/{z}/{x}/{y}@2x.png",
  tonerDark:
    "https://tiles.stadiamaps.com/tiles/stamen_toner_dark/{z}/{x}/{y}@2x.png",
  tonerBlacklite:
    "https://tiles.stadiamaps.com/tiles/stamen_toner_blacklite/{z}/{x}/{y}@2x.png",
};

const FIT_PADDING = [48, 48, 48, 48];
const FIT_MAX_ZOOM = 15;

export default function Map({
  className,
  center = [0, 0],
  zoom = 2,
  features,
  shouldFitFeatures = true,
  disabled,
  selectedFeatureId = null,
  onHover,
  onClick,
  ...props
}: Omit<ComponentProps<"div">, "children" | "onClick"> & {
  center?: [number, number];
  zoom?: number;
  features: { id: string; coordinates: [number, number]; count?: number }[];
  shouldFitFeatures?: boolean;
  disabled?: { interactions?: boolean };
  selectedFeatureId?: string | null;
  onHover?: (hovered: { id: string; x: number; y: number } | null) => void;
  onClick?: (featureId: string | null) => void;
}) {
  const divRef = useRef<ComponentRef<"div">>(null);
  const mapRef = useRef<OpenLayersMap | null>(null);
  const sourceRef = useRef<VectorSource | null>(null);
  const selectedFeatureIdRef = useRef(selectedFeatureId);
  const onHoverRef = useRef(onHover);
  const onClickRef = useRef(onClick);

  useEffect(() => {
    onHoverRef.current = onHover;
    onClickRef.current = onClick;
  }, [onHover, onClick]);

  useEffect(() => {
    selectedFeatureIdRef.current = selectedFeatureId;
    sourceRef.current?.changed();
  }, [selectedFeatureId]);

  const featuresKey = JSON.stringify(features);

  const centerLng = center[0];
  const centerLat = center[1];
  const areInteractionsDisabled = disabled?.interactions ?? false;
  const hasFeatures = features.length > 0;
  const shouldFitFeaturesRef = useRef(shouldFitFeatures);

  useEffect(() => {
    shouldFitFeaturesRef.current = shouldFitFeatures;
  }, [shouldFitFeatures]);

  useEffect(() => {
    const source = new VectorSource();
    const map = new OpenLayersMap({
      target: divRef.current ?? undefined,
      layers: [
        new TileLayer({
          source: new XYZ({
            url: TILE_URLS.tonerDark,
            tilePixelRatio: 2,
            maxZoom: 20,
            attributions: [
              '&copy; <a href="https://stadiamaps.com/" target="_blank">Stadia Maps</a>',
              '&copy; <a href="https://stamen.com/" target="_blank">Stamen Design</a>',
              '&copy; <a href="https://openmaptiles.org/" target="_blank">OpenMapTiles</a>',
              '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>',
            ],
          }),
        }),
        new VectorLayer({
          source,
          style: (feature) =>
            pickStyle(
              feature.get("count"),
              feature.getId() === selectedFeatureIdRef.current,
            ),
        }),
      ],
      view: new View({ center: fromLonLat([0, 0]), zoom: 2 }),
    });
    mapRef.current = map;
    sourceRef.current = source;

    map.on("click", (event) => {
      const feature = map.forEachFeatureAtPixel(event.pixel, (f) => f);
      onClickRef.current?.(feature ? String(feature.getId()) : null);
    });

    let hoveredId: string | null = null;
    map.on("pointermove", (event) => {
      const feature = map.forEachFeatureAtPixel(event.pixel, (f) => f);
      const nextHoveredId = feature ? String(feature.getId()) : null;
      if (nextHoveredId === hoveredId) return;
      hoveredId = nextHoveredId;

      const geometry = feature?.getGeometry();
      if (hoveredId === null || !(geometry instanceof Point) || !divRef.current)
        return onHoverRef.current?.(null);

      const [x, y] = map.getPixelFromCoordinate(geometry.getCoordinates());
      const rect = divRef.current.getBoundingClientRect();
      onHoverRef.current?.({
        id: hoveredId,
        x: rect.left + x,
        y: rect.top + y,
      });
    });

    return () => {
      map.setTarget(undefined);
      mapRef.current = null;
      sourceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const view = mapRef.current?.getView();
    if (!view || (shouldFitFeatures && hasFeatures)) return;
    view.setCenter(fromLonLat([centerLng, centerLat]));
    view.setZoom(zoom);
  }, [centerLng, centerLat, zoom, hasFeatures, shouldFitFeatures]);

  useEffect(() => {
    mapRef.current
      ?.getInteractions()
      .forEach((interaction) =>
        interaction.setActive(!areInteractionsDisabled),
      );
  }, [areInteractionsDisabled]);

  useEffect(() => {
    const map = mapRef.current;
    const source = sourceRef.current;
    if (!map || !source) return;
    const parsedFeatures: {
      id: string;
      coordinates: [number, number];
      count?: number;
    }[] = JSON.parse(featuresKey);
    source.clear();
    source.addFeatures(
      parsedFeatures.map(({ id, coordinates, count }) => {
        const feature = new Feature({
          geometry: new Point(fromLonLat(coordinates)),
          count,
        });
        feature.setId(id);
        return feature;
      }),
    );
    const extent = source.getExtent();
    if (!extent || source.isEmpty()) return;
    map.updateSize();
    if (!shouldFitFeaturesRef.current) return;
    map.getView().fit(extent, { padding: FIT_PADDING, maxZoom: FIT_MAX_ZOOM });
  }, [featuresKey]);

  return <div ref={divRef} className={cn("", className)} {...props} />;
}
