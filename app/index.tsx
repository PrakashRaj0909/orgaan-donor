import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useContext, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Animated, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Button, Card } from 'react-native-paper';
import { DataContext } from '../contexts/DataContext';

type Role = 'donor' | 'receiver' | null;
type Mode = 'selection' | 'login' | 'register';

interface DetailsType {
  name: string;
  age: string;
  bloodGroup: string;
  location: string;
  organ: string;
  phone: string;
  email: string;
  password: string;
}

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const ORGANS = ['Heart', 'Kidney', 'Liver', 'Lungs', 'Pancreas', 'Intestine', 'Cornea', 'Skin', 'Bone Marrow'];

export default function AuthScreen() {
  const context = useContext(DataContext);
  if (!context) {
    Alert.alert('Error', 'Context not found. Restart the app.');
    return null;
  }
  const { loginUser, registerUser } = context;

  const [mode, setMode] = useState<Mode>('selection');
  const [role, setRole] = useState<Role>(null);
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showBloodGroupPicker, setShowBloodGroupPicker] = useState(false);
  const [showOrganPicker, setShowOrganPicker] = useState(false);
  
  const [loginDetails, setLoginDetails] = useState({
    email: '',
    password: '',
  });

  const [registerDetails, setRegisterDetails] = useState<DetailsType>({
    name: '',
    age: '',
    bloodGroup: '',
    location: '',
    organ: '',
    phone: '',
    email: '',
    password: '',
  });

  const [errors, setErrors] = useState<Partial<DetailsType>>({});

  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateLogin = () => {
    const newErrors: any = {};
    if (!loginDetails.email || !isValidEmail(loginDetails.email)) 
      newErrors.email = 'Valid email is required';
    if (!loginDetails.password) 
      newErrors.password = 'Password is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateRegister = () => {
    const newErrors: Partial<DetailsType> = {};
    if (!registerDetails.name.trim()) newErrors.name = 'Name is required';
    if (!registerDetails.age || isNaN(Number(registerDetails.age)) || Number(registerDetails.age) < 18) 
      newErrors.age = 'Valid age (18+) is required';
    if (!registerDetails.bloodGroup.trim()) newErrors.bloodGroup = 'Blood Group is required';
    if (!registerDetails.location.trim()) newErrors.location = 'Location is required';
    if (!registerDetails.organ.trim()) newErrors.organ = 'Organ is required';
    if (!registerDetails.phone.trim() || registerDetails.phone.length < 10) 
      newErrors.phone = 'Valid 10-digit phone number is required';
    if (!registerDetails.email || !isValidEmail(registerDetails.email)) 
      newErrors.email = 'Valid email is required';
    if (!registerDetails.password || registerDetails.password.length < 6) 
      newErrors.password = 'Password must be at least 6 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateLogin()) return;
    
    setLoading(true);
    try {
      const result = await loginUser(loginDetails.email, loginDetails.password, role);

      if (result.success) {
        Alert.alert('Success', result.message);
        router.push(role === 'donor' ? '/donor' : '/receiver');
      } else {
        Alert.alert('Login Failed', result.message);
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!validateRegister()) return;
    
    setLoading(true);
    try {
      const details = {
        ...registerDetails,
        ...(role === 'donor' 
          ? { organToDonate: registerDetails.organ } 
          : { organNeeded: registerDetails.organ }
        )
      };

      const result = await registerUser(details, role);

      if (result.success) {
        Alert.alert('Success', result.message, [
          {
            text: 'OK',
            onPress: () => {
              setIsLogin(true);
              setRegisterDetails({
                name: '',
                age: '',
                bloodGroup: '',
                location: '',
                organ: '',
                phone: '',
                email: '',
                password: '',
              });
            }
          }
        ]);
      } else {
        Alert.alert('Registration Failed', result.message);
      }
    } catch (error) {
      console.error('Registration error:', error);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleSelection = (selectedRole: 'donor' | 'receiver') => {
    setRole(selectedRole);
    setMode('login');
    setIsLogin(true);
  };

  const resetToSelection = () => {
    setMode('selection');
    setRole(null);
    setIsLogin(true);
    setLoginDetails({ email: '', password: '' });
    setRegisterDetails({
      name: '',
      age: '',
      bloodGroup: '',
      location: '',
      organ: '',
      phone: '',
      email: '',
      password: '',
    });
    setErrors({});
  };

  const getBorderColor = (key: string): string => {
    return (errors as any)[key] ? '#ff6b6b' : '#ddd';
  };

  const selectBloodGroup = (bloodGroup: string) => {
    setRegisterDetails({ ...registerDetails, bloodGroup });
    if (errors.bloodGroup) setErrors({ ...errors, bloodGroup: '' });
    setShowBloodGroupPicker(false);
  };

  const selectOrgan = (organ: string) => {
    setRegisterDetails({ ...registerDetails, organ });
    if (errors.organ) setErrors({ ...errors, organ: '' });
    setShowOrganPicker(false);
  };

  // Animation values
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  // Pulsing heart animation
  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();

    // Fade in animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    return () => pulse.stop();
  }, []);

  // Role Selection Screen
  if (mode === 'selection') {
    return (
      <LinearGradient colors={['#FF6B9D', '#C06C84', '#6C5B7B', '#355C7D']} style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.roleSelection}>
            <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
              <LinearGradient
                colors={['#FF6B9D', '#FE5196', '#FC3A8C']}
                style={styles.logoContainer}
              >
                <Ionicons name="heart" size={80} color="white" />
              </LinearGradient>
            </Animated.View>
            
            <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
              <Text style={styles.mainTitle}>LifePulse</Text>
              <Text style={styles.subtitle}>💫 Connecting Hearts, Saving Lives 💫</Text>
              <Text style={styles.tagline}>Every pulse counts. Every life matters.</Text>
            </Animated.View>
            
            <Animated.View style={[{ opacity: fadeAnim, width: '100%' }]}>
              <Card style={styles.card}>
                <Card.Content>
                  <View style={styles.cardHeader}>
                    <View style={styles.decorativeLine} />
                    <Text style={styles.cardTitle}>Choose Your Role</Text>
                    <View style={styles.decorativeLine} />
                  </View>
                  
                  <TouchableOpacity 
                    style={styles.roleCard}
                    onPress={() => handleRoleSelection('donor')}
                    activeOpacity={0.7}
                  >
                    <LinearGradient
                      colors={['#667eea', '#764ba2']}
                      style={styles.roleIconGradient}
                    >
                      <Ionicons name="gift" size={32} color="white" />
                    </LinearGradient>
                    <View style={styles.roleTextContainer}>
                      <Text style={styles.roleTitle}>🎁 Donor</Text>
                      <Text style={styles.roleDescription}>Be a hero - Gift the miracle of life</Text>
                    </View>
                    <View style={styles.roleArrow}>
                      <Ionicons name="arrow-forward-circle" size={28} color="#667eea" />
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={styles.roleCard}
                    onPress={() => handleRoleSelection('receiver')}
                    activeOpacity={0.7}
                  >
                    <LinearGradient
                      colors={['#f093fb', '#f5576c']}
                      style={styles.roleIconGradient}
                    >
                      <Ionicons name="medical" size={32} color="white" />
                    </LinearGradient>
                    <View style={styles.roleTextContainer}>
                      <Text style={styles.roleTitle}>🏥 Receiver</Text>
                      <Text style={styles.roleDescription}>Find hope - Connect with donors</Text>
                    </View>
                    <View style={styles.roleArrow}>
                      <Ionicons name="arrow-forward-circle" size={28} color="#f5576c" />
                    </View>
                  </TouchableOpacity>
                </Card.Content>
              </Card>

              <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>10K+</Text>
                  <Text style={styles.statLabel}>Lives Saved</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>24/7</Text>
                  <Text style={styles.statLabel}>Support</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>100%</Text>
                  <Text style={styles.statLabel}>Secure</Text>
                </View>
              </View>
            </Animated.View>
          </View>
        </ScrollView>
      </LinearGradient>
    );
  }

  // Login/Register Screen
  return (
    <LinearGradient 
      colors={role === 'donor' ? ['#667eea', '#764ba2'] : ['#f093fb', '#f5576c']} 
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.authForm}>
          <TouchableOpacity onPress={resetToSelection} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>

          <Ionicons 
            name={role === 'donor' ? 'gift-outline' : 'medical-outline'} 
            size={70} 
            color="white" 
            style={styles.formIcon} 
          />
          
          <Text style={styles.title}>
            {role === 'donor' ? 'Donor' : 'Receiver'} {isLogin ? 'Login' : 'Registration'}
          </Text>

          <Card style={styles.formCard}>
            <Card.Content>
              {/* Toggle Login/Register */}
              <View style={styles.toggleContainer}>
                <TouchableOpacity
                  style={[styles.toggleButton, isLogin && styles.toggleButtonActive]}
                  onPress={() => {
                    setIsLogin(true);
                    setErrors({});
                  }}
                >
                  <Text style={[styles.toggleText, isLogin && styles.toggleTextActive]}>Login</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.toggleButton, !isLogin && styles.toggleButtonActive]}
                  onPress={() => {
                    setIsLogin(false);
                    setErrors({});
                  }}
                >
                  <Text style={[styles.toggleText, !isLogin && styles.toggleTextActive]}>Register</Text>
                </TouchableOpacity>
              </View>

              {isLogin ? (
                // Login Form
                <View style={styles.form}>
                  <View style={styles.inputContainer}>
                    <Ionicons name="mail-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, { borderColor: getBorderColor('email') }]}
                      placeholder="Email Address"
                      placeholderTextColor="#999"
                      value={loginDetails.email}
                      onChangeText={(text) => {
                        setLoginDetails({ ...loginDetails, email: text });
                        if (errors.email) setErrors({ ...errors, email: '' });
                      }}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  </View>
                  {errors.email && <Text style={styles.error}>{errors.email}</Text>}

                  <View style={styles.inputContainer}>
                    <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, { borderColor: getBorderColor('password') }]}
                      placeholder="Password"
                      placeholderTextColor="#999"
                      value={loginDetails.password}
                      onChangeText={(text) => {
                        setLoginDetails({ ...loginDetails, password: text });
                        if (errors.password) setErrors({ ...errors, password: '' });
                      }}
                      secureTextEntry
                    />
                  </View>
                  {errors.password && <Text style={styles.error}>{errors.password}</Text>}

                  <Button 
                    mode="contained" 
                    onPress={handleLogin} 
                    style={styles.submitButton}
                    disabled={loading}
                  >
                    {loading ? <ActivityIndicator color="white" /> : 'Login'}
                  </Button>
                </View>
              ) : (
                // Register Form
                <View style={styles.form}>
                  <View style={styles.inputContainer}>
                    <Ionicons name="person-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, { borderColor: getBorderColor('name') }]}
                      placeholder="Full Name"
                      placeholderTextColor="#999"
                      value={registerDetails.name}
                      onChangeText={(text) => {
                        setRegisterDetails({ ...registerDetails, name: text });
                        if (errors.name) setErrors({ ...errors, name: '' });
                      }}
                    />
                  </View>
                  {errors.name && <Text style={styles.error}>{errors.name}</Text>}

                  <View style={styles.inputContainer}>
                    <Ionicons name="calendar-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, { borderColor: getBorderColor('age') }]}
                      placeholder="Age"
                      placeholderTextColor="#999"
                      value={registerDetails.age}
                      onChangeText={(text) => {
                        setRegisterDetails({ ...registerDetails, age: text });
                        if (errors.age) setErrors({ ...errors, age: '' });
                      }}
                      keyboardType="numeric"
                    />
                  </View>
                  {errors.age && <Text style={styles.error}>{errors.age}</Text>}

                  {/* Blood Group Picker */}
                  <TouchableOpacity 
                    style={styles.inputContainer}
                    onPress={() => setShowBloodGroupPicker(true)}
                  >
                    <Ionicons name="water-outline" size={20} color="#666" style={styles.inputIcon} />
                    <View style={[styles.input, styles.pickerInput, { borderColor: getBorderColor('bloodGroup') }]}>
                      <Text style={registerDetails.bloodGroup ? styles.pickerTextSelected : styles.pickerTextPlaceholder}>
                        {registerDetails.bloodGroup || 'Select Blood Group'}
                      </Text>
                      <Ionicons name="chevron-down" size={20} color="#666" />
                    </View>
                  </TouchableOpacity>
                  {errors.bloodGroup && <Text style={styles.error}>{errors.bloodGroup}</Text>}

                  <View style={styles.inputContainer}>
                    <Ionicons name="location-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, { borderColor: getBorderColor('location') }]}
                      placeholder="Location"
                      placeholderTextColor="#999"
                      value={registerDetails.location}
                      onChangeText={(text) => {
                        setRegisterDetails({ ...registerDetails, location: text });
                        if (errors.location) setErrors({ ...errors, location: '' });
                      }}
                    />
                  </View>
                  {errors.location && <Text style={styles.error}>{errors.location}</Text>}

                  {/* Organ Picker */}
                  <TouchableOpacity 
                    style={styles.inputContainer}
                    onPress={() => setShowOrganPicker(true)}
                  >
                    <Ionicons name="medkit-outline" size={20} color="#666" style={styles.inputIcon} />
                    <View style={[styles.input, styles.pickerInput, { borderColor: getBorderColor('organ') }]}>
                      <Text style={registerDetails.organ ? styles.pickerTextSelected : styles.pickerTextPlaceholder}>
                        {registerDetails.organ || (role === 'donor' ? 'Select Organ to Donate' : 'Select Organ Needed')}
                      </Text>
                      <Ionicons name="chevron-down" size={20} color="#666" />
                    </View>
                  </TouchableOpacity>
                  {errors.organ && <Text style={styles.error}>{errors.organ}</Text>}

                  {/* Phone Number Input */}
                  <View style={styles.inputContainer}>
                    <Ionicons name="call-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, { borderColor: getBorderColor('phone') }]}
                      placeholder="Phone Number (10 digits)"
                      placeholderTextColor="#999"
                      value={registerDetails.phone}
                      onChangeText={(text) => {
                        setRegisterDetails({ ...registerDetails, phone: text });
                        if (errors.phone) setErrors({ ...errors, phone: '' });
                      }}
                      keyboardType="phone-pad"
                      maxLength={10}
                    />
                  </View>
                  {errors.phone && <Text style={styles.error}>{errors.phone}</Text>}

                  <View style={styles.inputContainer}>
                    <Ionicons name="mail-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, { borderColor: getBorderColor('email') }]}
                      placeholder="Email Address"
                      placeholderTextColor="#999"
                      value={registerDetails.email}
                      onChangeText={(text) => {
                        setRegisterDetails({ ...registerDetails, email: text });
                        if (errors.email) setErrors({ ...errors, email: '' });
                      }}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  </View>
                  {errors.email && <Text style={styles.error}>{errors.email}</Text>}

                  <View style={styles.inputContainer}>
                    <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, { borderColor: getBorderColor('password') }]}
                      placeholder="Password (min 6 characters)"
                      placeholderTextColor="#999"
                      value={registerDetails.password}
                      onChangeText={(text) => {
                        setRegisterDetails({ ...registerDetails, password: text });
                        if (errors.password) setErrors({ ...errors, password: '' });
                      }}
                      secureTextEntry
                    />
                  </View>
                  {errors.password && <Text style={styles.error}>{errors.password}</Text>}

                  <Button 
                    mode="contained" 
                    onPress={handleRegister} 
                    style={styles.submitButton}
                    disabled={loading}
                  >
                    {loading ? <ActivityIndicator color="white" /> : 'Create Account'}
                  </Button>
                </View>
              )}
            </Card.Content>
          </Card>
        </View>
      </ScrollView>

      {/* Blood Group Picker Modal */}
      <Modal
        visible={showBloodGroupPicker}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowBloodGroupPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Blood Group</Text>
              <TouchableOpacity onPress={() => setShowBloodGroupPicker(false)}>
                <Ionicons name="close-circle" size={28} color="#666" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.bloodGroupGrid}>
              {BLOOD_GROUPS.map((group) => (
                <TouchableOpacity
                  key={group}
                  style={[
                    styles.bloodGroupItem,
                    registerDetails.bloodGroup === group && styles.bloodGroupItemSelected
                  ]}
                  onPress={() => selectBloodGroup(group)}
                >
                  <Ionicons 
                    name="water" 
                    size={30} 
                    color={registerDetails.bloodGroup === group ? '#fff' : '#667eea'} 
                  />
                  <Text style={[
                    styles.bloodGroupText,
                    registerDetails.bloodGroup === group && styles.bloodGroupTextSelected
                  ]}>
                    {group}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* Organ Picker Modal */}
      <Modal
        visible={showOrganPicker}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowOrganPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {role === 'donor' ? 'Select Organ to Donate' : 'Select Organ Needed'}
              </Text>
              <TouchableOpacity onPress={() => setShowOrganPicker(false)}>
                <Ionicons name="close-circle" size={28} color="#666" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.organList}>
              {ORGANS.map((organ) => (
                <TouchableOpacity
                  key={organ}
                  style={[
                    styles.organItem,
                    registerDetails.organ === organ && styles.organItemSelected
                  ]}
                  onPress={() => selectOrgan(organ)}
                >
                  <Ionicons 
                    name="medkit" 
                    size={24} 
                    color={registerDetails.organ === organ ? '#fff' : '#667eea'} 
                  />
                  <Text style={[
                    styles.organText,
                    registerDetails.organ === organ && styles.organTextSelected
                  ]}>
                    {organ}
                  </Text>
                  {registerDetails.organ === organ && (
                    <Ionicons name="checkmark-circle" size={24} color="#fff" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  roleSelection: {
    alignItems: 'center',
  },
  logoContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
    shadowColor: '#FF6B9D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 15,
    elevation: 12,
  },
  logo: {
    marginBottom: 20,
  },
  mainTitle: {
    fontSize: 48,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 10,
    textAlign: 'center',
    letterSpacing: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 20,
    color: 'rgba(255, 255, 255, 0.95)',
    marginBottom: 8,
    textAlign: 'center',
    fontWeight: '600',
  },
  tagline: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.85)',
    marginBottom: 35,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  card: {
    width: '100%',
    borderRadius: 25,
    backgroundColor: 'white',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
  },
  decorativeLine: {
    flex: 1,
    height: 2,
    backgroundColor: '#E8E8E8',
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginHorizontal: 15,
    textAlign: 'center',
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    backgroundColor: '#FAFBFC',
    borderRadius: 18,
    marginBottom: 15,
    borderWidth: 2,
    borderColor: '#F0F0F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  roleIconGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  roleTextContainer: {
    flex: 1,
    marginLeft: 15,
  },
  roleTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2C3E50',
    marginBottom: 4,
  },
  roleDescription: {
    fontSize: 13,
    color: '#7F8C8D',
    lineHeight: 18,
  },
  roleArrow: {
    marginLeft: 10,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  authForm: {
    alignItems: 'center',
  },
  backButton: {
    position: 'absolute',
    top: -40,
    left: 0,
    padding: 10,
  },
  formIcon: {
    marginBottom: 15,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 25,
    textAlign: 'center',
  },
  formCard: {
    width: '100%',
    borderRadius: 20,
    backgroundColor: 'white',
    elevation: 8,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    padding: 4,
    marginBottom: 20,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  toggleButtonActive: {
    backgroundColor: 'white',
    elevation: 2,
  },
  toggleText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  toggleTextActive: {
    color: '#667eea',
    fontWeight: 'bold',
  },
  form: {
    width: '100%',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  inputIcon: {
    position: 'absolute',
    left: 15,
    zIndex: 1,
  },
  input: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 12,
    paddingLeft: 45,
    backgroundColor: '#fafafa',
    fontSize: 16,
  },
  error: {
    color: '#ff6b6b',
    fontSize: 12,
    marginBottom: 10,
    marginLeft: 5,
  },
  submitButton: {
    marginTop: 20,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#667eea',
    elevation: 3,
  },
  pickerInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pickerTextPlaceholder: {
    color: '#999',
    fontSize: 16,
  },
  pickerTextSelected: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingBottom: 30,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  bloodGroupGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 20,
    justifyContent: 'space-between',
  },
  bloodGroupItem: {
    width: '22%',
    aspectRatio: 1,
    backgroundColor: '#f8f9fa',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  bloodGroupItemSelected: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
  },
  bloodGroupText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 5,
  },
  bloodGroupTextSelected: {
    color: '#fff',
  },
  organList: {
    padding: 20,
  },
  organItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  organItemSelected: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
  },
  organText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 15,
    flex: 1,
  },
  organTextSelected: {
    color: '#fff',
  },
});