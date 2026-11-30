
import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

import {
  StyleSheet,
  Text,
  View,
  Pressable,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';

import { supabase } from './supabase';

export default function App() {
  const [showForm, setShowForm] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [policyNumber, setPolicyNumber] = useState('');
  const [claimType, setClaimType] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [reference, setReference] = useState('');

  const [documents, setDocuments] = useState<
    DocumentPicker.DocumentPickerAsset[]
  >([]);

  const [photos, setPhotos] = useState<
    ImagePicker.ImagePickerAsset[]
  >([]);

  const pickDocuments = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        multiple: true,
        copyToCacheDirectory: true,
      });

      if (!result.canceled) {
        setDocuments(previous => [...previous, ...result.assets]);
      }
    } catch (error) {
      Alert.alert('Error', 'Unable to select documents.');
    }
  };

  const pickPhotos = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        quality: 1,
      });

      if (!result.canceled) {
        setPhotos(previous => [...previous, ...result.assets]);
      }
    } catch (error) {
      Alert.alert('Error', 'Unable to select photos.');
    }
  };

  const removeDocument = (index: number) => {
    setDocuments(previous =>
      previous.filter((_, i) => i !== index)
    );
  };

  const removePhoto = (index: number) => {
    setPhotos(previous =>
      previous.filter((_, i) => i !== index)
    );
  };

  const getValidDate = () => {
    const dateParts = date.split('/');

    if (
      dateParts.length !== 3 ||
      !/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(date)
    ) {
      return null;
    }

    const [day, month, year] = dateParts;
    const formattedDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    const parsedDate = new Date(`${formattedDate}T00:00:00`);

    if (
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.getFullYear() !== Number(year) ||
      parsedDate.getMonth() + 1 !== Number(month) ||
      parsedDate.getDate() !== Number(day)
    ) {
      return null;
    }

    return formattedDate;
  };

  const uploadFile = async (
    uri: string,
    filePath: string,
    contentType: string
  ) => {
    const response = await fetch(uri);
    if (!response.ok) {
        throw new Error('Could not read selected file.');
    }

    const fileBlob = await response.blob();

    const { data, error } = await supabase.storage
      .from('claim-files')
      .upload(filePath, fileBlob, {
        contentType,
        upsert: false,
      });
    if (error) {
        throw error;
    }

    return data.path;
  };

  const submitClaim = async () => {

    if (loading) {
      return;
    }

    if (
      !name.trim() ||
      !policyNumber.trim() ||
      !claimType ||
      !description.trim() ||
      !date.trim()
    ) {
      return;
    }
    const incidentDate = getValidDate();

    if (!incidentDate) {
      return;
    }
    const claimReference = 'CLM-' + Date.now();

    setLoading(true);

    try {
      const uploadedDocuments = await Promise.all(
        documents.map(async (file, index) => {
          const safeName = file.name.replace(
            /[^a-zA-Z0-9._-]/g,
            '_'
          );

          const filePath =
            `claims/${claimReference}/documents/` +
            `${index}-${safeName}`;

          const storagePath = await uploadFile(
            file.uri,
            filePath,
            file.mimeType || 'application/pdf'
          );

          return {
            name: file.name,
            path: storagePath,
            mimeType: file.mimeType || 'application/pdf',
            size: file.size ?? null,
          };
        })
      );

      const uploadedPhotos = await Promise.all(
        photos.map(async (photo, index) => {
          const originalName =
            photo.fileName || `photo-${index + 1}.jpg`;

          const safeName = originalName.replace(
            /[^a-zA-Z0-9._-]/g,
            '_'
          );

          const filePath =
            `claims/${claimReference}/photos/` +
            `${index}-${safeName}`;

          const storagePath = await uploadFile(
            photo.uri,
            filePath,
            photo.mimeType || 'image/jpeg'
          );

          return {
            name: originalName,
            path: storagePath,
            mimeType: photo.mimeType || 'image/jpeg',
            width: photo.width,
            height: photo.height,
          };
        })
      );

      const { error } = await supabase
        .from('claims')
        .insert({
          claim_reference: claimReference,
          full_name: name.trim(),
          policy_number: policyNumber.trim(),
          claim_type: claimType,
          description: description.trim(),
          incident_date: incidentDate,
          documents: uploadedDocuments,
          photos: uploadedPhotos,
          status: 'Submitted',
        })
        .setHeader('Prefer', 'return=minimal');

      if (error) {
        throw error;
      }

      setReference(claimReference);
      setSubmitted(true);
      setShowForm(false);
      Alert.alert(
        'Success',
        'Your claim and files have been saved successfully!'
      );

    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Unable to submit claim. Please try again.';

      Alert.alert('Submission Failed', errorMessage);

    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setName('');
    setPolicyNumber('');
    setClaimType('');
    setDescription('');
    setDate('');
    setReference('');
    setDocuments([]);
    setPhotos([]);
    setSubmitted(false);
    setShowForm(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <StatusBar style="dark" />

      <Text style={styles.logo}>🛡️</Text>

      <Text style={styles.title}>
        AI Insurance Claims
      </Text>

      <Text style={styles.subtitle}>
        Your trusted partner for easy and fast insurance claims.
      </Text>

      {submitted ? (
        <View style={styles.card}>
          <Text style={styles.successIcon}>✅</Text>

          <Text style={styles.cardTitle}>
            Claim Submitted Successfully!
          </Text>

          <Text style={styles.description}>
            Your claim and files have been saved successfully.
          </Text>

          <Text style={styles.label}>
            Claim Reference Number
          </Text>

          <Text style={styles.reference}>
            {reference}
          </Text>

          <Text style={styles.label}>Customer Details</Text>
          <Text style={styles.detail}>Name: {name}</Text>
          <Text style={styles.detail}>Policy Number: {policyNumber}</Text>
          <Text style={styles.detail}>Claim Type: {claimType}</Text>
          <Text style={styles.detail}>Accident Date: {date}</Text>

          <Text style={styles.label}>Accident Description</Text>
          <Text style={styles.detail}>{description}</Text>

          <Text style={styles.label}>
            Uploaded Documents: {documents.length}
          </Text>

          <Text style={styles.label}>
            Uploaded Photos: {photos.length}
          </Text>

          <Pressable style={styles.button} onPress={resetForm}>
            <Text style={styles.buttonText}>
              Submit Another Claim
            </Text>
          </Pressable>
        </View>
      ) : showForm ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            Insurance Claim Form
          </Text>

          <Text style={styles.label}>Customer Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your full name"
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.label}>Policy Number</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter policy number"
            value={policyNumber}
            onChangeText={setPolicyNumber}
          />

          <Text style={styles.label}>Claim Type</Text>

          {['Car Accident', 'Health', 'Property'].map(type => (
            <Pressable
              key={type}
              style={[
                styles.option,
                claimType === type && styles.selectedOption,
              ]}
              onPress={() => setClaimType(type)}
            >
              <Text style={styles.optionText}>
                {claimType === type ? '🔘 ' : '⚪ '}
                {type}
              </Text>
            </Pressable>
          ))}

          <Text style={styles.label}>Accident Date</Text>
          <TextInput
            style={styles.input}
            placeholder="DD/MM/YYYY"
            value={date}
            onChangeText={setDate}
          />

          <Text style={styles.label}>Accident Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe what happened..."
            value={description}
            onChangeText={setDescription}
            multiline
          />

          <Text style={styles.label}>
            Upload Insurance Documents (PDF)
          </Text>

          <Pressable
            style={styles.uploadButton}
            onPress={pickDocuments}
          >
            <Text style={styles.buttonText}>
              📄 Select Documents
            </Text>
          </Pressable>

          {documents.map((file, index) => (
            <View
              style={styles.fileRow}
              key={`${file.uri}-${index}`}
            >
              <Text style={styles.fileName}>
                📄 {file.name}
              </Text>

              <Pressable onPress={() => removeDocument(index)}>
                <Text style={styles.removeText}>Remove</Text>
              </Pressable>
            </View>
          ))}

          <Text style={styles.label}>Upload Accident Photos</Text>

          <Pressable
            style={styles.uploadButton}
            onPress={pickPhotos}
          >
            <Text style={styles.buttonText}>
              📷 Select Accident Photos
            </Text>
          </Pressable>

          {photos.map((photo, index) => (
            <View
              style={styles.fileRow}
              key={`${photo.uri}-${index}`}
            >
              <Text style={styles.fileName}>
                📷 {photo.fileName || `Photo ${index + 1}`}
              </Text>

              <Pressable onPress={() => removePhoto(index)}>
                <Text style={styles.removeText}>Remove</Text>
              </Pressable>
            </View>
          ))}

          <Pressable
            style={[
              styles.button,
              loading && styles.disabledButton,
            ]}
            onPress={async () => {
              await submitClaim();
            }}
            disabled={loading}
           
          >
            <Text style={styles.buttonText}>
              {loading ? 'Uploading and Submitting...' : 'Submit Claim'}
            </Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Welcome!</Text>

          <Text style={styles.description}>
            Submit your insurance claim and let AI
            help you with the process.
          </Text>

          <Pressable
            style={styles.button}
            onPress={() => setShowForm(true)}
          >
            <Text style={styles.buttonText}>
              Submit a Claim
            </Text>
          </Pressable>
        </View>
      )}

      <Text style={styles.footer}>
        Powered by AI Technology
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#F3F7FC',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  logo: {
    fontSize: 50,
    marginBottom: 12,
  },
  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#173B67',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 25,
  },
  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    padding: 22,
    borderRadius: 18,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#173B67',
    marginBottom: 18,
    textAlign: 'center',
  },
  description: {
    fontSize: 15,
    color: '#64748B',
    lineHeight: 23,
    marginBottom: 22,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#173B67',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 9,
    padding: 13,
    fontSize: 15,
    color: '#173B67',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  option: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 9,
    marginBottom: 8,
  },
  selectedOption: {
    backgroundColor: '#DBEAFE',
    borderColor: '#2563EB',
  },
  optionText: {
    color: '#173B67',
    fontSize: 15,
  },
  button: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 22,
  },
  disabledButton: {
    opacity: 0.6,
  },
  uploadButton: {
    backgroundColor: '#173B67',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  backButton: {
    padding: 14,
    alignItems: 'center',
  },
  backText: {
    color: '#2563EB',
    fontWeight: 'bold',
  },
  successIcon: {
    fontSize: 45,
    textAlign: 'center',
    marginBottom: 12,
  },
  reference: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2563EB',
    marginVertical: 10,
  },
  detail: {
    color: '#475569',
    fontSize: 14,
    marginBottom: 8,
    lineHeight: 21,
  },
  fileRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    padding: 10,
    borderRadius: 8,
    marginTop: 8,
  },
  fileName: {
    color: '#475569',
    fontSize: 12,
    flex: 1,
  },
  removeText: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  footer: {
    marginTop: 25,
    color: '#94A3B8',
    fontSize: 13,
  },
});
