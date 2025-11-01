import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { catchError, map, tap, timeout } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { BusinessDetails, Product, Service } from '../interfaces/business.interface';

@Injectable({
  providedIn: 'root'
})
export class BusinessDetailsService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // ✅ FIXED: Get business details with CORRECT endpoints
  getBusinessDetails(businessId: number): Observable<BusinessDetails> {
    const token = this.getToken();
    const headers = new HttpHeaders({
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    // ✅ CORRECT ENDPOINTS based on your API structure
    const endpoints = [
      `${this.apiUrl}/api/business/${businessId}`, // Your actual endpoint
      `${this.apiUrl}/api/businesses/${businessId}`,
      `${this.apiUrl}/api/my-business/${businessId}`,
      `${this.apiUrl}/api/business/show/${businessId}`
    ];

    const tryEndpoint = (index: number): Observable<BusinessDetails> => {
      if (index >= endpoints.length) {
        console.warn('⚠️ All business endpoints failed, using fallback data');
        return of(this.getFallbackBusinessData(businessId));
      }

      const url = endpoints[index];
      console.log(`🔄 Fetching business details from: ${url}`);

      return this.http.get<any>(url, { headers }).pipe(
        timeout(10000),
        tap(response => console.log('✅ Business details raw response:', response)),
        map((response) => {
          // Handle different response formats
          let businessData = null;
          
          if (response?.success && response?.data) {
            businessData = response.data.business || response.data;
          } else if (response?.data) {
            businessData = response.data;
          } else if (response) {
            businessData = response;
          }
          
          if (businessData) {
            return this.mapBusinessData(businessData);
          } else {
            throw new Error('Invalid business data format');
          }
        }),
        catchError((error) => {
          console.error(`❌ Business endpoint failed: ${url}`, error.status);
          if (error.status === 404 || error.status === 0) {
            return tryEndpoint(index + 1);
          }
          return throwError(() => new Error(`Failed to load business details: ${error.message}`));
        })
      );
    };

    return tryEndpoint(0);
  }

  // ✅ FIXED: Get business products with PROPER data extraction
  getBusinessProducts(businessId: number): Observable<Product[]> {
    const token = this.getToken();
    const headers = new HttpHeaders({
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    const endpoints = [
      `${this.apiUrl}/api/business/${businessId}/products`,
      `${this.apiUrl}/api/business/products?business_id=${businessId}`,
      `${this.apiUrl}/api/products?business_id=${businessId}`,
      `${this.apiUrl}/api/business/products`
    ];

    const tryEndpoint = (index: number): Observable<Product[]> => {
      if (index >= endpoints.length) {
        console.log('⚠️ No products endpoint found, returning empty array');
        return of([]);
      }

      const url = endpoints[index];
      console.log(`🔄 Fetching products from: ${url}`);

      return this.http.get<any>(url, { headers }).pipe(
        timeout(10000),
        tap(response => console.log('🔍 Products raw response:', response)),
        map((response) => {
          let products: Product[] = [];
          
          // ✅ FIXED: Handle your actual API response structure
          if (response?.success && response?.data) {
            console.log('📁 Processing success=true with data structure');
            
            // Structure: { success: true, data: { products: [] } }
            if (response.data.products && Array.isArray(response.data.products)) {
              console.log('📁 Found products in response.data.products');
              products = response.data.products.map((item: any) => this.mapProductData(item));
            } 
            // Structure: { success: true, data: [] }
            else if (Array.isArray(response.data)) {
              console.log('📁 Found products in response.data array');
              products = response.data.map((item: any) => this.mapProductData(item));
            }
            // Structure: { success: true, products: [] }
            else if (Array.isArray(response.products)) {
              console.log('📁 Found products in response.products');
              products = response.products.map((item: any) => this.mapProductData(item));
            }
            // Structure: { success: true, data: { data: [] } } - nested
            else if (response.data.data && Array.isArray(response.data.data)) {
              console.log('📁 Found products in response.data.data');
              products = response.data.data.map((item: any) => this.mapProductData(item));
            }
          } 
          // Direct array response
          else if (Array.isArray(response)) {
            console.log('📁 Found direct array response');
            products = response.map((item: any) => this.mapProductData(item));
          }
          // Structure: { data: [] } without success flag
          else if (response?.data && Array.isArray(response.data)) {
            console.log('📁 Found products in response.data');
            products = response.data.map((item: any) => this.mapProductData(item));
          }
          // Structure: { products: [] } without success flag
          else if (response?.products && Array.isArray(response.products)) {
            console.log('📁 Found products in response.products');
            products = response.products.map((item: any) => this.mapProductData(item));
          }
          
          console.log(`✅ FINAL Mapped ${products.length} products:`, products);
          return products;
        }),
        catchError((error) => {
          console.error(`❌ Products endpoint failed: ${url}`, error.status);
          if (error.status === 404) {
            return tryEndpoint(index + 1);
          }
          return of([]);
        })
      );
    };

    return tryEndpoint(0);
  }

  // ✅ FIXED: Get business services with PROPER data extraction
  getBusinessServices(businessId: number): Observable<Service[]> {
    const token = this.getToken();
    const headers = new HttpHeaders({
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    const endpoints = [
      `${this.apiUrl}/api/business/${businessId}/services`,
      `${this.apiUrl}/api/business/services?business_id=${businessId}`,
      `${this.apiUrl}/api/services?business_id=${businessId}`,
      `${this.apiUrl}/api/business/services`
    ];

    const tryEndpoint = (index: number): Observable<Service[]> => {
      if (index >= endpoints.length) {
        console.log('⚠️ No services endpoint found, returning empty array');
        return of([]);
      }

      const url = endpoints[index];
      console.log(`🔄 Fetching services from: ${url}`);

      return this.http.get<any>(url, { headers }).pipe(
        timeout(10000),
        tap(response => console.log('🔍 Services raw response:', response)),
        map((response) => {
          let services: Service[] = [];
          
          // ✅ FIXED: Handle your actual API response structure
          if (response?.success && response?.data) {
            console.log('📁 Processing success=true with data structure');
            
            // Structure: { success: true, data: { services: [] } }
            if (response.data.services && Array.isArray(response.data.services)) {
              console.log('📁 Found services in response.data.services');
              services = response.data.services.map((item: any) => this.mapServiceData(item));
            } 
            // Structure: { success: true, data: [] }
            else if (Array.isArray(response.data)) {
              console.log('📁 Found services in response.data array');
              services = response.data.map((item: any) => this.mapServiceData(item));
            }
            // Structure: { success: true, services: [] }
            else if (Array.isArray(response.services)) {
              console.log('📁 Found services in response.services');
              services = response.services.map((item: any) => this.mapServiceData(item));
            }
            // Structure: { success: true, data: { data: [] } } - nested
            else if (response.data.data && Array.isArray(response.data.data)) {
              console.log('📁 Found services in response.data.data');
              services = response.data.data.map((item: any) => this.mapServiceData(item));
            }
          } 
          // Direct array response
          else if (Array.isArray(response)) {
            console.log('📁 Found direct array response');
            services = response.map((item: any) => this.mapServiceData(item));
          }
          // Structure: { data: [] } without success flag
          else if (response?.data && Array.isArray(response.data)) {
            console.log('📁 Found services in response.data');
            services = response.data.map((item: any) => this.mapServiceData(item));
          }
          // Structure: { services: [] } without success flag
          else if (response?.services && Array.isArray(response.services)) {
            console.log('📁 Found services in response.services');
            services = response.services.map((item: any) => this.mapServiceData(item));
          }
          
          console.log(`✅ FINAL Mapped ${services.length} services:`, services);
          return services;
        }),
        catchError((error) => {
          console.error(`❌ Services endpoint failed: ${url}`, error.status);
          if (error.status === 404) {
            return tryEndpoint(index + 1);
          }
          return of([]);
        })
      );
    };

    return tryEndpoint(0);
  }

  // ✅ FIXED: Create product with proper error handling
  createProduct(productData: any): Observable<any> {
    const token = this.getToken();
    if (!token) {
      return throwError(() => new Error('Authentication required'));
    }

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    const apiData = {
      business_id: productData.business_id,
      name: productData.name,
      description: productData.description || '',
      cost: productData.price?.toString() || '0',
      image: '[]'
    };

    const endpoints = [
      `${this.apiUrl}/api/business/products`,
      `${this.apiUrl}/api/products`,
      `${this.apiUrl}/api/business/${productData.business_id}/products`
    ];

    const tryEndpoint = (index: number): Observable<any> => {
      if (index >= endpoints.length) {
        return throwError(() => new Error('No product creation endpoint available'));
      }

      const url = endpoints[index];
      console.log('➕ Creating product at:', url, apiData);

      return this.http.post(url, apiData, { headers }).pipe(
        timeout(15000),
        map((response: any) => {
          console.log('✅ Product created successfully:', response);
          return {
            success: true,
            message: response?.message || 'Product created successfully',
            data: response?.data || response
          };
        }),
        catchError((error: HttpErrorResponse) => {
          console.error(`❌ Product creation failed at ${url}:`, error);
          if (error.status === 404) {
            return tryEndpoint(index + 1);
          }
          return this.handleApiError(error, 'create product');
        })
      );
    };

    return tryEndpoint(0);
  }

  // ✅ FIXED: Create service with proper error handling
  createService(serviceData: any): Observable<any> {
    const token = this.getToken();
    if (!token) {
      return throwError(() => new Error('Authentication required'));
    }

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    const apiData = {
      business_id: serviceData.business_id,
      name: serviceData.name,
      description: serviceData.description || '',
      cost: serviceData.price?.toString() || '0',
      duration: serviceData.duration || '',
      image: '[]'
    };

    const endpoints = [
      `${this.apiUrl}/api/business/services`,
      `${this.apiUrl}/api/services`,
      `${this.apiUrl}/api/business/${serviceData.business_id}/services`
    ];

    const tryEndpoint = (index: number): Observable<any> => {
      if (index >= endpoints.length) {
        return throwError(() => new Error('No service creation endpoint available'));
      }

      const url = endpoints[index];
      console.log('➕ Creating service at:', url, apiData);

      return this.http.post(url, apiData, { headers }).pipe(
        timeout(15000),
        map((response: any) => {
          console.log('✅ Service created successfully:', response);
          return {
            success: true,
            message: response?.message || 'Service created successfully',
            data: response?.data || response
          };
        }),
        catchError((error: HttpErrorResponse) => {
          console.error(`❌ Service creation failed at ${url}:`, error);
          if (error.status === 404) {
            return tryEndpoint(index + 1);
          }
          return this.handleApiError(error, 'create service');
        })
      );
    };

    return tryEndpoint(0);
  }

  // ✅ FIXED: Update business
  updateBusiness(businessId: number, businessData: any): Observable<any> {
    const token = this.getToken();
    if (!token) {
      return throwError(() => new Error('Authentication required'));
    }

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    const endpoints = [
      `${this.apiUrl}/api/business/${businessId}`,
      `${this.apiUrl}/api/businesses/${businessId}`,
      `${this.apiUrl}/api/business/update/${businessId}`
    ];

    const tryEndpoint = (index: number): Observable<any> => {
      if (index >= endpoints.length) {
        return throwError(() => new Error('No business update endpoint available'));
      }

      const url = endpoints[index];
      console.log('✏️ Updating business at:', url, businessData);

      return this.http.put(url, businessData, { headers }).pipe(
        timeout(15000),
        map((response: any) => {
          console.log('✅ Business updated successfully:', response);
          return {
            success: true,
            message: response?.message || 'Business updated successfully',
            data: response?.data || response
          };
        }),
        catchError((error: HttpErrorResponse) => {
          console.error(`❌ Business update failed at ${url}:`, error);
          if (error.status === 404) {
            return tryEndpoint(index + 1);
          }
          return this.handleApiError(error, 'update business');
        })
      );
    };

    return tryEndpoint(0);
  }

  // ✅ FIXED: Delete business
  deleteBusiness(businessId: number): Observable<any> {
    const token = this.getToken();
    if (!token) {
      return throwError(() => new Error('Authentication required'));
    }

    const headers = new HttpHeaders({
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    const endpoints = [
      `${this.apiUrl}/api/business/${businessId}`,
      `${this.apiUrl}/api/businesses/${businessId}`,
      `${this.apiUrl}/api/business/delete/${businessId}`
    ];

    const tryEndpoint = (index: number): Observable<any> => {
      if (index >= endpoints.length) {
        return throwError(() => new Error('No business delete endpoint available'));
      }

      const url = endpoints[index];
      console.log('🗑️ Deleting business at:', url);

      return this.http.delete(url, { headers }).pipe(
        timeout(15000),
        map((response: any) => {
          console.log('✅ Business deleted successfully:', response);
          return {
            success: true,
            message: response?.message || 'Business deleted successfully',
            data: response?.data || response
          };
        }),
        catchError((error: HttpErrorResponse) => {
          console.error(`❌ Business deletion failed at ${url}:`, error);
          if (error.status === 404) {
            return tryEndpoint(index + 1);
          }
          return this.handleApiError(error, 'delete business');
        })
      );
    };

    return tryEndpoint(0);
  }

  // ✅ IMPROVED: Helper methods
  private mapProductData(data: any): Product {
    console.log('🔍 Mapping raw product data:', data);
    
    const mappedProduct: Product = {
      id: data.id,
      business_id: data.business_id,
      name: data.name || 'Unnamed Product',
      description: data.description || '',
      price: this.parsePrice(data.cost, data.price),
      cost: this.parsePrice(data.cost, data.price),
      category_id: data.category_id || 1,
      images: this.parseImageField(data.images || data.image),
      image: data.image,
      is_active: data.is_active !== false,
      created_at: data.created_at,
      updated_at: data.updated_at
    };
    
    console.log('✅ Successfully mapped product:', mappedProduct);
    return mappedProduct;
  }

  private mapServiceData(data: any): Service {
    console.log('🔍 Mapping raw service data:', data);
    
    const mappedService: Service = {
      id: data.id,
      business_id: data.business_id,
      name: data.name || 'Unnamed Service',
      description: data.description || '',
      price: this.parsePrice(data.cost, data.price),
      cost: this.parsePrice(data.cost, data.price),
      duration: data.duration || '',
      category_id: data.category_id || 1,
      images: this.parseImageField(data.images || data.image),
      image: data.image,
      is_active: data.is_active !== false,
      created_at: data.created_at,
      updated_at: data.updated_at
    };
    
    console.log('✅ Successfully mapped service:', mappedService);
    return mappedService;
  }

  private mapBusinessData(data: any): BusinessDetails {
    console.log('🔍 Mapping raw business data:', data);
    
    return {
      id: data.id || 0,
      business_name: data.business_name || 'Business Name',
      business_type: data.business_type || 'General',
      description: data.description || 'No description available',
      contact_phone: data.contact_phone || 'Not available',
      contact_email: data.contact_email || 'Not available',
      website: data.website || '---',
      address: data.address || 'No address available',
      category: data.category?.name || data.category || 'General',
      subcategory: data.subcategory || 'General',
      verification_status: data.verification_status || 'pending',
      gst_number: data.gst_number || '---',
      fssai_number: data.fssai_number || '---',
      images: this.parseImageField(data.images || data.image),
      amenities: data.amenities || [],
      opening_hours: data.opening_hours || this.getDefaultOpeningHours(),
      products: data.products || [],
      services: data.services || []
    };
  }

  private getFallbackBusinessData(businessId: number): BusinessDetails {
    return {
      id: businessId,
      business_name: 'My Business',
      business_type: 'General',
      description: 'This is your business. Update your details to get started.',
      contact_phone: 'Add your phone number',
      contact_email: 'Add your email',
      website: '---',
      address: 'Add your business address',
      category: 'General',
      subcategory: 'General',
      verification_status: 'pending',
      gst_number: '---',
      fssai_number: '---',
      images: ['assets/missing-image.jpeg'],
      amenities: [],
      opening_hours: this.getDefaultOpeningHours(),
      products: [],
      services: []
    };
  }

  private parsePrice(cost: any, price: any): number {
    const costNum = Number(cost);
    const priceNum = Number(price);
    
    if (!isNaN(costNum) && costNum > 0) return costNum;
    if (!isNaN(priceNum) && priceNum > 0) return priceNum;
    return 0;
  }

  private parseImageField(imageField: any): string[] {
    if (!imageField || imageField === '[]' || imageField === 'assets/missing-image.jpeg') {
      return ['assets/missing-image.jpeg'];
    }
    
    if (Array.isArray(imageField)) {
      return imageField.length > 0 ? imageField : ['assets/missing-image.jpeg'];
    }
    
    if (typeof imageField === 'string') {
      try {
        if (imageField.startsWith('[') || imageField.startsWith('{')) {
          const parsed = JSON.parse(imageField);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
        return [imageField];
      } catch {
        return imageField ? [imageField] : ['assets/missing-image.jpeg'];
      }
    }
    
    return ['assets/missing-image.jpeg'];
  }

  private getDefaultOpeningHours(): any[] {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    return days.map(day => ({
      day,
      open_time: '09:00',
      close_time: '18:00',
      is_closed: false
    }));
  }

  private handleApiError(error: HttpErrorResponse, operation: string): Observable<never> {
    let errorMessage = `Failed to ${operation}`;

    if (error.status === 0) {
      errorMessage = 'Network error: Unable to connect to server. Please check your internet connection.';
    } else if (error.status === 401) {
      errorMessage = 'Authentication failed. Please login again.';
    } else if (error.status === 403) {
      errorMessage = 'You do not have permission to perform this action.';
    } else if (error.status === 422) {
      const validationErrors = error.error?.errors;
      if (validationErrors) {
        const firstError = Object.values(validationErrors)[0];
        if (Array.isArray(firstError)) {
          errorMessage = firstError[0];
        } else {
          errorMessage = String(firstError);
        }
      } else if (error.error?.message) {
        errorMessage = error.error.message;
      }
    } else if (error.status === 404) {
      errorMessage = 'The requested resource was not found.';
    } else if (error.status >= 500) {
      errorMessage = 'Server error. Please try again later.';
    } else if (error.error?.message) {
      errorMessage = error.error.message;
    }

    console.error(`🔴 ${operation} failed:`, errorMessage);
    return throwError(() => new Error(errorMessage));
  }

  private getToken(): string | null {
    return localStorage.getItem('authToken');
  }
}