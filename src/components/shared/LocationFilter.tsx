import { MapPin } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { LocationFilter as LocationFilterType } from '@/types';

interface LocationFilterProps {
  value: LocationFilterType;
  onChange: (filter: LocationFilterType) => void;
}

// Kenya regions/counties
const KENYA_REGIONS = [
  'Nairobi',
  'Mombasa',
  'Kisumu',
  'Nakuru',
  'Eldoret',
  'Machakos',
  'Kiambu',
  'Nyeri',
  'Kakamega',
  'Meru',
  'Thika',
  'Malindi',
];

const COUNTRIES = ['Kenya', 'Uganda', 'Tanzania', 'Rwanda'];

const LocationFilter = ({ value, onChange }: LocationFilterProps) => {
  return (
    <div className="flex flex-wrap items-center gap-3 p-4 bg-card rounded-lg border">
      <div className="flex items-center gap-2 text-muted-foreground">
        <MapPin className="h-4 w-4" />
        <span className="text-sm font-medium">Filter by Location:</span>
      </div>
      
      <Select
        value={value.country || 'all'}
        onValueChange={(val) => onChange({ 
          ...value, 
          country: val === 'all' ? undefined : val,
          region: undefined,
          city: undefined 
        })}
      >
        <SelectTrigger className="w-36">
          <SelectValue placeholder="Country" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Countries</SelectItem>
          {COUNTRIES.map((country) => (
            <SelectItem key={country} value={country}>{country}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={value.region || 'all'}
        onValueChange={(val) => onChange({ 
          ...value, 
          region: val === 'all' ? undefined : val,
          city: undefined 
        })}
      >
        <SelectTrigger className="w-40">
          <SelectValue placeholder="Region/County" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Regions</SelectItem>
          {KENYA_REGIONS.map((region) => (
            <SelectItem key={region} value={region}>{region}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {value.region && (
        <Select
          value={value.city || 'all'}
          onValueChange={(val) => onChange({ ...value, city: val === 'all' ? undefined : val })}
        >
          <SelectTrigger className="w-36">
            <SelectValue placeholder="City/Area" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Areas</SelectItem>
            <SelectItem value={value.region}>{value.region} Central</SelectItem>
          </SelectContent>
        </Select>
      )}
    </div>
  );
};

export default LocationFilter;
