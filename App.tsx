import React, {
  useMemo,
  useState,
  useRef,
  useEffect,
  useCallback,
} from "react";

import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Linking,
  useWindowDimensions,
  StatusBar,
  SafeAreaView,
  Image,
  Animated,
  Easing,
} from "react-native";

import { COLORS, BUSINESS } from "./src/constants/brand";
import { categories, menuSections, money } from "./src/data/menu";
import type { Food, Portion, CartItem } from "./src/types/menu";
import FoodCard from "./src/components/FoodCard";
import { styles } from "./src/styles/styles";

import {
  openWhatsApp,
  sendWhatsAppOrder as sendOrderToWhatsApp,
} from "./src/utils/whatsapp";

// --------------------------------------------------
// ANIMATED SECTION
// --------------------------------------------------

type AnimatedSectionProps = {
  children: React.ReactNode;
  style?: object;
  delay?: number;
};

function AnimatedSection({ children, style, delay = 0 }: AnimatedSectionProps) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(35)).current;
  const hasAnimated = useRef(false);

  const animateIn = useCallback(() => {
    if (hasAnimated.current) return;

    hasAnimated.current = true;

    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 700,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 700,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [delay, opacity, translateY]);

  useEffect(() => {
    animateIn();
  }, [animateIn]);

  return (
    <Animated.View
      onLayout={animateIn}
      style={[
        style,
        {
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

// --------------------------------------------------
// MAIN APP
// --------------------------------------------------

export default function App() {
  const { width } = useWindowDimensions();

  const isDesktop = width >= 900;
  const isTablet = width >= 600;

  // --------------------------------------------------
  // STATES
  // --------------------------------------------------

  const [activeCategory, setActiveCategory] = useState("All");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [specialRequest, setSpecialRequest] = useState("");
  const [showBackToTop, setShowBackToTop] = useState(false);

  // --------------------------------------------------
  // REFERENCES
  // --------------------------------------------------

  const scrollViewRef = useRef<React.ElementRef<typeof ScrollView>>(null);
  const orderSectionY = useRef(0);

  const floatingCartAnimation = useRef(new Animated.Value(0)).current;

  const heroOpacity = useRef(new Animated.Value(0)).current;
  const heroTranslateY = useRef(new Animated.Value(35)).current;
  const heroImageScale = useRef(new Animated.Value(0.85)).current;

  const foodFloat = useRef(new Animated.Value(0)).current;
  const foodRotate = useRef(new Animated.Value(0)).current;

  const categoryAnimation = useRef(new Animated.Value(1)).current;

  const backToTopAnimation = useRef(new Animated.Value(0)).current;

  const cartPulse = useRef(new Animated.Value(1)).current;

  // --------------------------------------------------
  // CART TOTALS
  // --------------------------------------------------

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  // --------------------------------------------------
  // HERO ENTRANCE ANIMATION
  // --------------------------------------------------

  useEffect(() => {
    Animated.parallel([
      Animated.timing(heroOpacity, {
        toValue: 1,
        duration: 900,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),

      Animated.spring(heroTranslateY, {
        toValue: 0,
        friction: 8,
        tension: 45,
        useNativeDriver: true,
      }),

      Animated.spring(heroImageScale, {
        toValue: 1,
        friction: 6,
        tension: 45,
        delay: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [heroOpacity, heroTranslateY, heroImageScale]);

  // --------------------------------------------------
  // FLOATING FOOD IMAGE
  // --------------------------------------------------

  useEffect(() => {
    const floatAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(foodFloat, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(foodFloat, {
          toValue: 0,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    const rotateAnimation = Animated.loop(
      Animated.timing(foodRotate, {
        toValue: 1,
        duration: 18000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );

    floatAnimation.start();
    rotateAnimation.start();

    return () => {
      floatAnimation.stop();
      rotateAnimation.stop();
    };
  }, [foodFloat, foodRotate]);

  // --------------------------------------------------
  // FLOATING CART ANIMATION
  // --------------------------------------------------

  useEffect(() => {
    Animated.spring(floatingCartAnimation, {
      toValue: totalItems > 0 ? 1 : 0,
      useNativeDriver: true,
      friction: 7,
      tension: 60,
    }).start();

    if (totalItems > 0) {
      Animated.sequence([
        Animated.spring(cartPulse, {
          toValue: 1.08,
          friction: 4,
          useNativeDriver: true,
        }),
        Animated.spring(cartPulse, {
          toValue: 1,
          friction: 5,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [totalItems, floatingCartAnimation, cartPulse]);

  // --------------------------------------------------
  // BACK TO TOP ANIMATION
  // --------------------------------------------------

  useEffect(() => {
    Animated.spring(backToTopAnimation, {
      toValue: showBackToTop ? 1 : 0,
      useNativeDriver: true,
      friction: 8,
      tension: 65,
    }).start();
  }, [showBackToTop, backToTopAnimation]);

  // --------------------------------------------------
  // ADD TO CART
  // --------------------------------------------------

  const addToCart = (food: Food, portion: Portion) => {
    const cartId = `${food.id}-${portion.name}`;

    setCart((previous) => {
      const existing = previous.find((item) => item.id === cartId);

      if (existing) {
        return previous.map((item) =>
          item.id === cartId
            ? {
                ...item,
                quantity: item.quantity + 1,
              }
            : item,
        );
      }

      return [
        ...previous,
        {
          id: cartId,
          name: food.name,
          portion: portion.name,
          price: portion.price,
          quantity: 1,
        },
      ];
    });
  };

  // --------------------------------------------------
  // UPDATE CART QUANTITY
  // --------------------------------------------------

  const updateQuantity = (id: string, change: number) => {
    setCart((previous) =>
      previous
        .map((item) =>
          item.id === id
            ? {
                ...item,
                quantity: item.quantity + change,
              }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  // --------------------------------------------------
  // FILTER MENU
  // --------------------------------------------------

  const visibleSections = useMemo(() => {
    if (activeCategory === "All") {
      return menuSections;
    }

    return menuSections.filter((section) => section.title === activeCategory);
  }, [activeCategory]);

  // --------------------------------------------------
  // CATEGORY TRANSITION
  // --------------------------------------------------

  const changeCategory = (category: string) => {
    if (category === activeCategory) return;

    Animated.timing(categoryAnimation, {
      toValue: 0,
      duration: 160,
      useNativeDriver: true,
    }).start(() => {
      setActiveCategory(category);
      categoryAnimation.setValue(0);

      Animated.spring(categoryAnimation, {
        toValue: 1,
        friction: 8,
        tension: 55,
        useNativeDriver: true,
      }).start();
    });
  };

  // --------------------------------------------------
  // WHATSAPP ORDER
  // --------------------------------------------------

  const handleWhatsAppOrder = () => {
    if (!cart.length) return;

    void sendOrderToWhatsApp(cart, customerName, specialRequest);
  };

  const handleOpenWhatsApp = () => {
    void openWhatsApp();
  };

  // --------------------------------------------------
  // CONTACT ACTIONS
  // --------------------------------------------------

  const openInstagram = () => {
    void Linking.openURL(BUSINESS.instagram);
  };

  const openPhone = () => {
    void Linking.openURL(`tel:+${BUSINESS.phone}`);
  };

  // --------------------------------------------------
  // SCROLL ACTIONS
  // --------------------------------------------------

  const scrollToMenu = () => {
    setActiveCategory("All");

    scrollViewRef.current?.scrollTo({
      y: 650,
      animated: true,
    });
  };

  const scrollToTop = () => {
    scrollViewRef.current?.scrollTo({
      y: 0,
      animated: true,
    });
  };

  const scrollToOrder = () => {
    scrollViewRef.current?.scrollTo({
      y: Math.max(orderSectionY.current - 20, 0),
      animated: true,
    });
  };

  const handleScroll = (event: {
    nativeEvent: {
      contentOffset: {
        y: number;
      };
    };
  }) => {
    const scrollPosition = event.nativeEvent.contentOffset.y;

    setShowBackToTop(scrollPosition > 450);
  };

  // --------------------------------------------------
  // ANIMATED VALUES
  // --------------------------------------------------

  const foodTranslateY = foodFloat.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -15],
  });

  const foodRotation = foodRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const categoryOpacity = categoryAnimation;

  const categoryTranslateY = categoryAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [15, 0],
  });

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />

      {/* ==============================================
          NAVIGATION
      ============================================== */}

      <View style={styles.nav}>
        <TouchableOpacity
          onPress={scrollToTop}
          style={styles.brand}
          activeOpacity={0.8}
        >
          <View style={styles.brandMark}>
            <Image
              source={require("./assets/logo.png")}
              style={styles.brandMarkText}
              resizeMode="contain"
            />
          </View>

          <View>
            <Text style={styles.brandName}>DEE KITCHEN</Text>
            <Text style={styles.brandSub}>TASTA</Text>
          </View>
        </TouchableOpacity>

        {isDesktop && (
          <View style={styles.navLinks}>
            <Text onPress={scrollToTop} style={styles.navLink}>
              Home
            </Text>

            <Text onPress={scrollToMenu} style={styles.navLink}>
              Our Menu
            </Text>

            <Text style={styles.navLink}>About Us</Text>
            <Text style={styles.navLink}>Contact</Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.navOrder}
          onPress={handleOpenWhatsApp}
          activeOpacity={0.8}
        >
          <Text style={styles.navOrderText}>Order Now ↗</Text>
        </TouchableOpacity>
      </View>

      {/* ==============================================
          MAIN PAGE
      ============================================== */}

      <ScrollView
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 110,
        }}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {/* ==========================================
            HERO
        ========================================== */}

        <Animated.View
          style={[
            styles.hero,
            {
              paddingHorizontal: isDesktop ? 75 : 24,
              flexDirection: isDesktop ? "row" : "column",
              opacity: heroOpacity,
              transform: [{ translateY: heroTranslateY }],
            },
          ]}
        >
          <View style={styles.heroContent}>
            <View style={styles.eyebrow}>
              <View style={styles.eyebrowDot} />
              <Text style={styles.eyebrowText}>A TASTE OF CALABAR</Text>
            </View>

            <View style={styles.heroTitleWrapper}>
              <View style={styles.heroEyebrow}>
                <View style={styles.heroEyebrowLine} />

                <Text style={styles.heroEyebrowText}>
                  GOOD FOOD. GREAT MEMORIES.
                </Text>
              </View>

              <View style={styles.heroHeading}>
                <Text
                  style={[
                    styles.heroTitle,
                    {
                      fontSize: isDesktop ? 70 : 47,
                    },
                  ]}
                >
                  Real food.
                </Text>

                <View style={styles.heroHighlightWrapper}>
                  <Text
                    style={[
                      styles.heroHighlight,
                      {
                        fontSize: isDesktop ? 70 : 45,
                      },
                    ]}
                  >
                    Real flavour.
                  </Text>

                  <Text style={styles.heroHighlightStar}>✦</Text>
                </View>

                <View style={styles.heroLastWrapper}>
                  <Text
                    style={[
                      styles.heroLast,
                      {
                        fontSize: isDesktop ? 70 : 47,
                      },
                    ]}
                  >
                    Real love.
                  </Text>

                  <Text style={styles.heroAccent}>♥</Text>
                </View>
              </View>

              <View style={styles.heroCaption}>
                <View style={styles.heroCaptionLine} />

                <Text style={styles.heroCaptionText}>
                  AUTHENTIC CALABAR FLAVOURS
                </Text>
              </View>
            </View>

            <View style={styles.heroNote}>
              <Text style={styles.heroNoteText}>
                ♥ Made with love. Served with pride.
              </Text>
            </View>
          </View>

          {/* HERO VISUAL */}

          <View
            style={[
              styles.heroVisual,
              {
                minHeight: isDesktop ? 450 : 270,
              },
            ]}
          >
            <Animated.View
              pointerEvents="none"
              style={{
                position: "absolute",
                width: isDesktop ? 370 : 245,
                height: isDesktop ? 370 : 245,
                borderRadius: 999,
                borderWidth: 1,
                borderStyle: "dashed",
                borderColor: COLORS.primary + "55",
                transform: [{ rotate: foodRotation }],
              }}
            />

            <Animated.View
              style={{
                transform: [
                  { translateY: foodTranslateY },
                  { scale: heroImageScale },
                ],
              }}
            >
              <View style={styles.heroCircle}>
                <Image
                  source={require("./assets/africanMeal.png")}
                  style={styles.heroFoodImage}
                  resizeMode="contain"
                />
              </View>
            </Animated.View>

            <Text style={styles.heroVisualTitle}>THE TASTE OF HOME</Text>

            <Text style={styles.heroVisualSub}>CALABAR FLAVOURS</Text>

            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeTop}>HOT • FRESH</Text>

              <Text style={styles.heroBadgeBottom}>ALWAYS DELICIOUS</Text>
            </View>
          </View>
        </Animated.View>

        {/* ==========================================
            BRAND STRIP
        ========================================== */}

        <View style={styles.brandStrip}>
          <Text style={styles.stripText}>AUTHENTIC CALABAR TASTE</Text>

          <Text style={styles.stripDot}>✦</Text>

          <Text style={styles.stripText}>FRESHLY PREPARED</Text>

          <Text style={styles.stripDot}>✦</Text>

          <Text style={styles.stripText}>MADE WITH LOVE</Text>
        </View>

        {/* ==========================================
            MENU INTRODUCTION
        ========================================== */}

        <AnimatedSection style={styles.menuIntro}>
          <Text style={styles.sectionEyebrow}>GOOD FOOD STARTS HERE</Text>

          <Text style={styles.sectionTitle}>Explore Our Menu</Text>

          <Text style={styles.sectionDescription}>
            From rich pepper soups to traditional soups and delicious stews,
            there's something for every craving.
          </Text>
        </AnimatedSection>

        {/* ==========================================
            CATEGORY FILTER
        ========================================== */}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryContainer}
        >
          {categories.map((category) => {
            const selected = activeCategory === category;

            return (
              <TouchableOpacity
                key={category}
                onPress={() => changeCategory(category)}
                activeOpacity={0.75}
                style={[
                  styles.categoryButton,
                  selected && styles.categoryActive,
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    selected && styles.categoryTextActive,
                  ]}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* ==========================================
            MENU SECTIONS
        ========================================== */}

        <Animated.View
          style={{
            opacity: categoryOpacity,
            transform: [{ translateY: categoryTranslateY }],
          }}
        >
          {visibleSections.map((section, sectionIndex) => (
            <View key={section.title} style={styles.menuSection}>
              <View style={styles.menuSectionHeading}>
                <View>
                  <Text style={styles.sectionNumber}>
                    0{sectionIndex + 1} / MENU
                  </Text>

                  <Text style={styles.menuSectionTitle}>{section.title}</Text>

                  <Text style={styles.menuSectionSub}>{section.subtitle}</Text>
                </View>

                <Text style={styles.menuDecor}>✦</Text>
              </View>

              <View
                style={[
                  styles.foodGrid,
                  {
                    flexDirection: "row",
                    flexWrap: "wrap",
                    justifyContent: "flex-start",
                    alignItems: "stretch",
                  },
                ]}
              >
                {section.items.map((food, foodIndex) => (
                  <FoodCard
                    key={food.id}
                    food={food}
                    isDesktop={isDesktop}
                    isTablet={isTablet}
                    onAdd={addToCart}
                    animationDelay={Math.min(foodIndex * 65, 300)}
                  />
                ))}
              </View>
            </View>
          ))}
        </Animated.View>

        {/* ==========================================
            ABOUT SECTION
        ========================================== */}

        <AnimatedSection
          style={[
            styles.aboutSection,
            {
              flexDirection: isDesktop ? "row" : "column",
            },
          ]}
        >
          <View style={styles.aboutVisual}>
            <Text style={styles.aboutEmoji}>♥</Text>

            <Text style={styles.aboutVisualTitle}>COOKED WITH LOVE</Text>

            <Text style={styles.aboutVisualSub}>INSPIRED BY CALABAR</Text>
          </View>

          <View style={styles.aboutContent}>
            <Text style={styles.sectionEyebrow}>OUR STORY</Text>

            <Text style={styles.aboutTitle}>
              More than food.
              {"\n"}
              <Text style={{ color: COLORS.primary }}>
                It's a taste of home.
              </Text>
            </Text>

            <Text style={styles.aboutText}>
              At Dee Kitchen Tasta, we celebrate the richness of authentic
              Calabar cuisine. Every pot is prepared with care, bold ingredients
              and a passion for bringing people together over delicious food.
            </Text>

            <Text style={styles.aboutText}>
              Whether you're craving a comforting bowl of pepper soup, a
              traditional soup for the family or a rich homemade stew, there's
              always something special waiting for you.
            </Text>

            <Text style={styles.aboutSignature}>Dee Kitchen Tasta ♥</Text>
          </View>
        </AnimatedSection>

        {/* ==========================================
            ORDER SECTION
        ========================================== */}

        <AnimatedSection style={styles.orderSection}>
          <View
            onLayout={(event) => {
              orderSectionY.current = event.nativeEvent.layout.y;
            }}
          >
            <Text style={styles.sectionEyebrow}>
              YOUR CRAVINGS, OUR PRIORITY
            </Text>

            <Text style={styles.orderTitle}>Ready to taste the goodness?</Text>

            <Text style={styles.orderDescription}>
              Add your favourites to your order and send them straight to us on
              WhatsApp.
            </Text>

            <View style={styles.cartContainer}>
              <View style={styles.cartHeading}>
                <View>
                  <Text style={styles.cartTitle}>Your Order</Text>

                  <Text style={styles.cartSubtitle}>
                    {totalItems} item(s) selected
                  </Text>
                </View>

                <Text style={styles.cartIcon}>🛒</Text>
              </View>

              {cart.length === 0 ? (
                <View style={styles.emptyCart}>
                  <Text style={styles.emptyCartIcon}>🥘</Text>

                  <Text style={styles.emptyCartTitle}>
                    Your basket is empty
                  </Text>

                  <Text style={styles.emptyCartText}>
                    Explore our menu and add something delicious.
                  </Text>

                  <TouchableOpacity
                    onPress={scrollToMenu}
                    activeOpacity={0.8}
                    style={{
                      marginTop: 18,
                      backgroundColor: COLORS.primary,
                      paddingHorizontal: 22,
                      paddingVertical: 12,
                      borderRadius: 30,
                    }}
                  >
                    <Text
                      style={{
                        color: "#FFFFFF",
                        fontWeight: "700",
                      }}
                    >
                      Explore Menu →
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : (
                cart.map((item) => (
                  <Animated.View
                    key={item.id}
                    style={[
                      styles.cartItem,
                      {
                        transform: [{ scale: cartPulse }],
                      },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cartItemName}>{item.name}</Text>

                      <Text style={styles.cartItemPortion}>
                        {item.portion} · {money(item.price)}
                      </Text>
                    </View>

                    <View style={styles.quantityControls}>
                      <TouchableOpacity
                        onPress={() => updateQuantity(item.id, -1)}
                        style={styles.quantityButton}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.quantityText}>−</Text>
                      </TouchableOpacity>

                      <Text style={styles.quantityValue}>{item.quantity}</Text>

                      <TouchableOpacity
                        onPress={() => updateQuantity(item.id, 1)}
                        style={styles.quantityButton}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.quantityText}>+</Text>
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.cartItemPrice}>
                      {money(item.price * item.quantity)}
                    </Text>
                  </Animated.View>
                ))
              )}

              {cart.length > 0 && (
                <>
                  <View style={styles.cartDivider} />

                  <Text style={styles.inputLabel}>Your name</Text>

                  <TextInput
                    placeholder="Enter your name"
                    placeholderTextColor={COLORS.muted}
                    value={customerName}
                    onChangeText={setCustomerName}
                    style={styles.textInput}
                  />

                  <Text style={styles.inputLabel}>
                    Special requests (optional)
                  </Text>

                  <TextInput
                    placeholder="Any special instructions?"
                    placeholderTextColor={COLORS.muted}
                    value={specialRequest}
                    onChangeText={setSpecialRequest}
                    style={[
                      styles.textInput,
                      {
                        minHeight: 85,
                        textAlignVertical: "top",
                      },
                    ]}
                    multiline
                  />

                  <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Estimated total</Text>

                    <Text style={styles.totalValue}>{money(totalPrice)}</Text>
                  </View>

                  <Text style={styles.checkoutNote}>
                    Delivery or pickup arrangements and any applicable charges
                    will be confirmed on WhatsApp.
                  </Text>

                  <TouchableOpacity
                    style={styles.whatsappButton}
                    onPress={handleWhatsAppOrder}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.whatsappButtonText}>
                      Send Order via WhatsApp ↗
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        </AnimatedSection>

        {/* ==========================================
            CONTACT
        ========================================== */}

        <AnimatedSection style={styles.contactSection}>
          <View style={styles.contactContent}>
            <Text style={styles.sectionEyebrow}>
              WE'D LOVE TO HEAR FROM YOU
            </Text>

            <Text style={styles.contactTitle}>
              Let's make your next meal special.
            </Text>

            <Text style={styles.contactDescription}>
              Have questions about our menu or want to place an order? Get in
              touch with us.
            </Text>

            <TouchableOpacity
              onPress={openPhone}
              style={styles.contactItem}
              activeOpacity={0.75}
            >
              <Text style={styles.contactIcon}>☎</Text>

              <View>
                <Text style={styles.contactLabel}>CALL / WHATSAPP</Text>

                <Text style={styles.contactValue}>{BUSINESS.displayPhone}</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={openInstagram}
              style={styles.contactItem}
              activeOpacity={0.75}
            >
              <Text style={styles.contactIcon}>◎</Text>

              <View>
                <Text style={styles.contactLabel}>INSTAGRAM</Text>

                <Text style={styles.contactValue}>@dees_kitchen</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.contactItem}>
              <Text style={styles.contactIcon}>⌖</Text>

              <View style={{ flex: 1 }}>
                <Text style={styles.contactLabel}>OUR LOCATION</Text>

                <Text style={styles.contactValue}>{BUSINESS.address}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.contactButton}
              onPress={handleOpenWhatsApp}
              activeOpacity={0.8}
            >
              <Text style={styles.contactButtonText}>
                Chat With Us on WhatsApp →
              </Text>
            </TouchableOpacity>
          </View>
        </AnimatedSection>

        {/* ==========================================
            FOOTER
        ========================================== */}

        <AnimatedSection style={styles.footer}>
          <View style={styles.footerBrand}>
            <Text style={styles.footerBrandName}>DEE KITCHEN TASTA</Text>

            <Text style={styles.footerTagline}>
              Authentic Calabar flavours, cooked fresh and served with love.
            </Text>
          </View>

          <View style={styles.footerDivider} />

          <Text style={styles.footerSlogan}>
            HOT. BOLD. ALWAYS A GOOD IDEA.
          </Text>

          <Text style={styles.copyright}>
            © {new Date().getFullYear()} Dee Kitchen Tasta. All rights reserved.
          </Text>
        </AnimatedSection>
      </ScrollView>

      {/* ==============================================
          FLOATING CART
      ============================================== */}

      <Animated.View
        pointerEvents={totalItems > 0 ? "auto" : "none"}
        style={[
          styles.floatingCartWrapper,
          {
            opacity: floatingCartAnimation,
            transform: [
              {
                translateY: floatingCartAnimation.interpolate({
                  inputRange: [0, 1],
                  outputRange: [35, 0],
                }),
              },
              {
                scale: floatingCartAnimation.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.85, 1],
                }),
              },
            ],
          },
        ]}
      >
        <TouchableOpacity
          style={styles.floatingCart}
          onPress={scrollToOrder}
          activeOpacity={0.85}
        >
          <View style={styles.floatingCartIconWrapper}>
            <Text style={styles.floatingCartIcon}>🛒</Text>

            <View style={styles.floatingCartBadge}>
              <Text style={styles.floatingCartBadgeText}>
                {totalItems > 99 ? "99+" : totalItems}
              </Text>
            </View>
          </View>

          <View style={styles.floatingCartContent}>
            <Text style={styles.floatingCartTitle}>Your Cart</Text>

            <Text style={styles.floatingCartSubtitle}>
              {totalItems} {totalItems === 1 ? "item" : "items"}
            </Text>
          </View>

          <View style={styles.floatingCartPriceWrapper}>
            <Text style={styles.floatingCartPrice}>{money(totalPrice)}</Text>

            <Text style={styles.floatingCartArrow}>→</Text>
          </View>
        </TouchableOpacity>
      </Animated.View>

      {/* ==============================================
          BACK TO TOP
      ============================================== */}

      <Animated.View
        pointerEvents={showBackToTop ? "auto" : "none"}
        style={[
          styles.backToTop,
          {
            opacity: backToTopAnimation,
            transform: [
              {
                translateY: backToTopAnimation.interpolate({
                  inputRange: [0, 1],
                  outputRange: [20, 0],
                }),
              },
              {
                scale: backToTopAnimation.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.8, 1],
                }),
              },
            ],
          },
        ]}
      >
        <TouchableOpacity onPress={scrollToTop} activeOpacity={0.8}>
          <Text style={styles.backToTopIcon}>↑</Text>
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
}
