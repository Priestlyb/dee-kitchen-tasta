import React, { useEffect, useRef, useState } from "react";

import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Animated,
  Easing,
} from "react-native";

import { COLORS } from "../constants/brand";
import { money } from "../data/menu";
import type { Food, Portion } from "../types/menu";
import { styles } from "../styles/styles";

type FoodCardProps = {
  food: Food;
  isDesktop: boolean;
  isTablet: boolean;
  onAdd: (food: Food, portion: Portion) => void;
  animationDelay?: number;
};

export default function FoodCard({
  food,
  isDesktop,
  isTablet,
  onAdd,
  animationDelay = 0,
}: FoodCardProps) {
  const [selected, setSelected] = useState(food.portions[0]);

  const entrance = useRef(new Animated.Value(0)).current;
  const imageScale = useRef(new Animated.Value(1)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;
  const selectionAnimation = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(entrance, {
      toValue: 1,
      duration: 650,
      delay: animationDelay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [entrance, animationDelay]);

  const animateSelection = (portion: Portion) => {
    setSelected(portion);

    selectionAnimation.setValue(0.96);

    Animated.spring(selectionAnimation, {
      toValue: 1,
      friction: 5,
      tension: 160,
      useNativeDriver: true,
    }).start();
  };

  const handleAdd = () => {
    Animated.sequence([
      Animated.timing(buttonScale, {
        toValue: 0.94,
        duration: 90,
        useNativeDriver: true,
      }),
      Animated.spring(buttonScale, {
        toValue: 1,
        friction: 4,
        tension: 180,
        useNativeDriver: true,
      }),
    ]).start();

    onAdd(food, selected);
  };

  const handleImagePressIn = () => {
    Animated.spring(imageScale, {
      toValue: 1.06,
      friction: 5,
      tension: 100,
      useNativeDriver: true,
    }).start();
  };

  const handleImagePressOut = () => {
    Animated.spring(imageScale, {
      toValue: 1,
      friction: 5,
      tension: 100,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.foodCard,
        {
          width: isDesktop ? "31.5%" : isTablet ? "47.5%" : "100%",
          opacity: entrance,
          transform: [
            {
              translateY: entrance.interpolate({
                inputRange: [0, 1],
                outputRange: [28, 0],
              }),
            },
            {
              scale: entrance.interpolate({
                inputRange: [0, 1],
                outputRange: [0.97, 1],
              }),
            },
          ],
        },
      ]}
    >
      {/* FOOD IMAGE */}
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={handleImagePressIn}
        onPressOut={handleImagePressOut}
        style={styles.foodCardVisual}
      >
        <View style={styles.foodCardCircle}>
          <Animated.View
            style={{
              width: "100%",
              height: "100%",
              transform: [{ scale: imageScale }],
            }}
          >
            <Image
              source={food.image}
              style={styles.foodCardImage}
              resizeMode="cover"
            />
          </Animated.View>
        </View>

        <View style={styles.foodCardTag}>
          <Text style={styles.foodCardTagText}>DEE'S SPECIAL</Text>
        </View>
      </TouchableOpacity>

      {/* FOOD DETAILS */}
      <View style={styles.foodCardContent}>
        <Text style={styles.foodName}>{food.name}</Text>

        <Text style={styles.foodDescription}>{food.description}</Text>

        <Text style={styles.portionLabel}>SELECT YOUR PORTION</Text>

        {/* PORTION OPTIONS */}
        <Animated.View
          style={[
            styles.portionList,
            {
              transform: [{ scale: selectionAnimation }],
            },
          ]}
        >
          {food.portions.map((portion) => {
            const isSelected = selected.name === portion.name;

            return (
              <TouchableOpacity
                key={portion.name}
                activeOpacity={0.75}
                onPress={() => animateSelection(portion)}
                style={[
                  styles.portionOption,
                  isSelected && styles.portionSelected,
                ]}
              >
                <View style={styles.portionLeft}>
                  <View
                    style={[styles.radio, isSelected && styles.radioSelected]}
                  >
                    {isSelected && <View style={styles.radioDot} />}
                  </View>

                  <Text
                    style={[
                      styles.portionName,
                      isSelected && {
                        color: COLORS.primary,
                        fontWeight: "700",
                      },
                    ]}
                  >
                    {portion.name}
                  </Text>
                </View>

                <Text
                  style={[
                    styles.portionPrice,
                    isSelected && {
                      color: COLORS.primary,
                      fontWeight: "700",
                    },
                  ]}
                >
                  {money(portion.price)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </Animated.View>

        {/* ADD TO ORDER */}
        <Animated.View
          style={{
            transform: [{ scale: buttonScale }],
          }}
        >
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.addButton}
            onPress={handleAdd}
          >
            <Text style={styles.addButtonText}>+ Add to Order</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Animated.View>
  );
}
