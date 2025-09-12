import { useState, useEffect } from 'react';
import { trpc } from '../trpc';
import { 
  Plus, 
  Edit, 
  Trash2, 
  GripVertical, 
  ChevronDown, 
  ChevronRight,
  Eye,
  EyeOff
} from 'lucide-react';

interface NavigationItem {
  id: string;
  name: string;
  type: 'builtin' | 'page' | 'post' | 'custom';
  target: string;
  parentId?: string;
  order: number;
  published: boolean;
  children?: NavigationItem[];
}

export default function NavigationEditor() {
  const [navigationItems, setNavigationItems] = useState<NavigationItem[]>([]);
  const [editingItem, setEditingItem] = useState<NavigationItem | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<'builtin' | 'page' | 'post' | 'custom'>('builtin');

  const { data: navigationData, refetch } = trpc.navigation.getAll.useQuery();
  const { data: targets } = trpc.navigation.getTargets.useQuery();
  
  const createMutation = trpc.navigation.create.useMutation({
    onSuccess: () => {
      refetch();
      setIsCreating(false);
    },
  });

  const updateMutation = trpc.navigation.update.useMutation({
    onSuccess: () => {
      refetch();
      setEditingItem(null);
    },
  });

  const deleteMutation = trpc.navigation.delete.useMutation({
    onSuccess: () => refetch(),
  });

  const reorderMutation = trpc.navigation.reorder.useMutation({
    onSuccess: () => refetch(),
  });

  useEffect(() => {
    if (navigationData) {
      setNavigationItems(navigationData);
    }
  }, [navigationData]);

  useEffect(() => {
    if (editingItem) {
      setSelectedType(editingItem.type);
    }
  }, [editingItem]);

  const toggleExpanded = (itemId: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedItems(newExpanded);
  };

  const handleCreate = (formData: FormData) => {
    const name = formData.get('name') as string;
    const type = formData.get('type') as 'builtin' | 'page' | 'post' | 'custom';
    const target = formData.get('target') as string;
    const parentId = formData.get('parentId') as string || undefined;
    const order = parseInt(formData.get('order') as string) || 0;
    const published = formData.get('published') === 'on';

    createMutation.mutate({
      name,
      type,
      target,
      parentId,
      order,
      published,
    } as any);
  };

  const handleUpdate = (formData: FormData) => {
    if (!editingItem) return;

    const name = formData.get('name') as string;
    const type = formData.get('type') as 'builtin' | 'page' | 'post' | 'custom';
    const target = formData.get('target') as string;
    const parentId = formData.get('parentId') as string || undefined;
    const order = parseInt(formData.get('order') as string) || 0;
    const published = formData.get('published') === 'on';

    updateMutation.mutate({
      id: editingItem.id,
      name,
      type,
      target,
      parentId,
      order,
      published,
    } as any);
  };

  const handleDelete = async (itemId: string) => {
    if (confirm('Are you sure you want to delete this navigation item?')) {
      try {
        await deleteMutation.mutateAsync({ id: itemId });
      } catch (error: any) {
        alert(error.message);
      }
    }
  };

  const handleDragStart = (e: React.DragEvent, itemId: string) => {
    setDraggedItem(itemId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e: React.DragEvent, targetItemId: string, targetParentId?: string) => {
    e.preventDefault();
    if (!draggedItem || draggedItem === targetItemId) return;

    // Find the dragged item and its current position
    const draggedItemData = findItemById(navigationItems, draggedItem);
    if (!draggedItemData) return;

    // Calculate new order
    const targetSiblings = navigationItems.filter(item => 
      item.parentId === targetParentId && item.id !== draggedItem
    );
    const newOrder = targetSiblings.length;

    // Update the dragged item
    await reorderMutation.mutateAsync({
      items: [
        {
          id: draggedItem,
          order: newOrder,
          parentId: targetParentId,
        },
      ],
    });

    setDraggedItem(null);
  };

  const findItemById = (items: NavigationItem[], id: string): NavigationItem | null => {
    for (const item of items) {
      if (item.id === id) return item;
      if (item.children) {
        const found = findItemById(item.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  const renderNavigationItem = (item: NavigationItem, level: number = 0) => {
    const isExpanded = expandedItems.has(item.id);
    const hasChildren = item.children && item.children.length > 0;

    return (
      <div
        key={item.id}
        className="border border-gray-200 rounded-lg mb-2 bg-white"
        draggable
        onDragStart={(e) => handleDragStart(e, item.id)}
        onDragOver={handleDragOver}
        onDrop={(e) => handleDrop(e, item.id, item.parentId)}
      >
        <div className="flex items-center p-3">
          <div className="flex items-center space-x-2" style={{ marginLeft: `${level * 20}px` }}>
            {hasChildren && (
              <button
                onClick={() => toggleExpanded(item.id)}
                className="p-1 hover:bg-gray-100 rounded"
              >
                {isExpanded ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </button>
            )}
            
            <GripVertical className="h-4 w-4 text-gray-400 cursor-move" />
            
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
              item.published 
                ? 'bg-green-100 text-green-800' 
                : 'bg-gray-100 text-gray-800'
            }`}>
              {item.published ? <Eye className="h-3 w-3 mr-1" /> : <EyeOff className="h-3 w-3 mr-1" />}
              {item.published ? 'Published' : 'Draft'}
            </span>
            
            <span className="text-sm font-medium text-gray-900">{item.name}</span>
            
            <span className="text-xs text-gray-500">({item.type})</span>
            
            <span className="text-xs text-gray-400">{item.target}</span>
          </div>
          
          <div className="ml-auto flex items-center space-x-2">
            <button
              onClick={() => setEditingItem(item)}
              className="p-1 text-gray-400 hover:text-gray-600"
            >
              <Edit className="h-4 w-4" />
            </button>
            <button
              onClick={() => handleDelete(item.id)}
              className="p-1 text-gray-400 hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
        
        {hasChildren && isExpanded && (
          <div className="border-t border-gray-200 p-2">
            {item.children!.map(child => renderNavigationItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  const renderTargetField = () => {
    if (selectedType === 'custom') {
      return (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Custom URL
          </label>
          <input
            type="text"
            name="target"
            defaultValue={editingItem?.target || ''}
            placeholder="https://example.com or /custom-path"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            required
          />
        </div>
      );
    }

    return (
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Target
        </label>
        <select
          name="target"
          defaultValue={editingItem?.target || ''}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          required
        >
          <option value="">Select target...</option>
          {selectedType === 'builtin' && targets?.builtin?.map((target: any) => (
            <option key={target.id} value={target.target}>
              {target.title} ({target.type})
            </option>
          ))}
          {selectedType === 'page' && targets?.pages?.map((target: any) => (
            <option key={target.id} value={target.target}>
              {target.title} (page)
            </option>
          ))}
          {selectedType === 'post' && targets?.posts?.map((target: any) => (
            <option key={target.id} value={target.target}>
              {target.title} (post)
            </option>
          ))}
        </select>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Navigation Management</h2>
        <button
          onClick={() => {
            setIsCreating(true);
            setSelectedType('builtin');
          }}
          className="btn btn-primary"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Navigation Item
        </button>
      </div>

      {/* Navigation Tree */}
      <div className="card p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Navigation Structure</h3>
        {navigationItems.length > 0 ? (
          <div>
            {navigationItems.map(item => renderNavigationItem(item))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            No navigation items yet. Create your first one!
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {(isCreating || editingItem) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              {isCreating ? 'Create Navigation Item' : 'Edit Navigation Item'}
            </h3>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              if (isCreating) {
                handleCreate(formData);
              } else {
                handleUpdate(formData);
              }
            }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    defaultValue={editingItem?.name || ''}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Type
                  </label>
                  <select
                    name="type"
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value as 'builtin' | 'page' | 'post' | 'custom')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                    required
                  >
                    <option value="builtin">Built-in Page</option>
                    <option value="page">Custom Page</option>
                    <option value="post">Blog Post</option>
                    <option value="custom">Custom URL</option>
                  </select>
                </div>
                
                {renderTargetField()}
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Parent Item (optional)
                  </label>
                  <select
                    name="parentId"
                    defaultValue={editingItem?.parentId || ''}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">No parent (top level)</option>
                    {navigationItems.map(item => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Order
                  </label>
                  <input
                    type="number"
                    name="order"
                    defaultValue={editingItem?.order || 0}
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    name="published"
                    defaultChecked={editingItem?.published !== false}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 block text-sm text-gray-900">
                    Published
                  </label>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreating(false);
                    setEditingItem(null);
                    setSelectedType('builtin');
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                >
                  {isCreating ? 'Create' : 'Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
