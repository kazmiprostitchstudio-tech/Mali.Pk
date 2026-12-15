import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation } from '@apollo/client';
import { gql } from '@apollo/client';

const CREATE_PRODUCT_MUTATION = gql`
  mutation CreateProduct($input: CreateProductInput!) {
    createProduct(input: $input) {
      _id
      name
      slug
      description
      price
      category
      isFeatured
      mainImage
    }
  }
`;

export function AddProduct({ onSuccess }) {
  const {
    register,
    handleSubmit,
    state: { errors },
    reset,
  } = useForm();

  const [createProduct] = useMutation(CREATE_PRODUCT_MUTATION);

  const onSubmit = async (data) => {
    try {
      const { name, slug, description, price, category } = data;
      const { data: result, errors: graphqlErrors } = await createProduct({
        variables: { input: { name, slug, description, price, category } },
      });

      if (graphqlErrors) {
        throw new Error(graphqlErrors[0]?.message || 'GraphQL error');
      }

      if (onSuccess) onSuccess(result.createProduct);
      reset();
    } catch (err) {
      console.error('Product creation error:', err);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">Add New Product</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Product Name</label>
          <input
            {...register('name', { required: 'Name is required' })}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
          />
          {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Slug</label>
          <input
            {...register('slug', { required: 'Slug is required' })}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
          />
          {errors.slug && <p className="text-red-500 text-sm mt-1">{errors.slug.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Description</label>
          <textarea
            {...register('description', { required: 'Description is required' })}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary h-24"
          />
          {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Price (PKR)</label>
          <input
            type="number"
            {...register('price', { required: 'Price is required', min: 0 })}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
          />
          {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Category</label>
          <select
            {...register('category', { required: 'Category is required' })}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">Select category</option>
            <option value="plants">Plants</option>
            <option value="tools">Gardening Tools</option>
            <option value="seeds">Seeds</option>
            <option value="services">Services</option>
          </select>
          {errors.category && <p className="text-red-500 text-sm mt-1">{errors.category.message}</p>}
        </div>

        <button
          type="submit"
          className="w-full px-6 py-3 bg-primary text-white rounded-md font-medium hover:bg-primary/90 transition-colors"
        >
          Create Product
        </button>
      </form>
    </div>
  );
}
